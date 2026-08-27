"""Fluxos positivos e negativos do núcleo de autenticação."""

from datetime import timedelta

import pytest
from werkzeug.security import check_password_hash, generate_password_hash

from backend.aplicacao.auth.servico import exigir_sessao
from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.base import agora_utc
from backend.aplicacao.modelos.enums import EstadoUtilizador, PapelUtilizador
from backend.aplicacao.modelos.sessao import SessaoUtilizador
from backend.aplicacao.modelos.utilizador import Utilizador


PALAVRA_PASSE = "Segura-2026-ITC"
NOVA_PALAVRA_PASSE = "Renovada-2026-ITC"


@pytest.fixture()
def app_auth(app):
    with app.app_context():
        base_dados.create_all()
    return app


@pytest.fixture()
def cliente_auth(app_auth):
    return app_auth.test_client()


def _criar_utilizador(
    app,
    email: str = "admin@itctalenthub.local",
    estado: EstadoUtilizador = EstadoUtilizador.ACTIVO,
    exigir_troca: bool = True,
) -> None:
    with app.app_context():
        base_dados.session.add(
            Utilizador(
                nome="Administrador ITC",
                email_normalizado=email,
                palavra_passe_hash=generate_password_hash(
                    PALAVRA_PASSE,
                    method="scrypt",
                ),
                papel=PapelUtilizador.ADMINISTRADOR,
                estado=estado,
                exigir_troca_palavra_passe=exigir_troca,
            )
        )
        base_dados.session.commit()


def _login(cliente, email="admin@itctalenthub.local", palavra_passe=PALAVRA_PASSE):
    return cliente.post(
        "/api/v1/auth/login",
        json={"email": email, "palavra_passe": palavra_passe},
    )


def test_registo_cria_hash_sessao_e_cookies_seguros(app_auth, cliente_auth):
    resposta = cliente_auth.post(
        "/api/v1/auth/registo",
        json={
            "nome": "Ana Matola",
            "email": "Ana.Matola@ITC.AC.MZ",
            "palavra_passe": PALAVRA_PASSE,
            "papel": "estudante",
            "termos_aceites": True,
        },
    )

    assert resposta.status_code == 201
    assert resposta.get_json()["dados"]["utilizador"]["email"] == "ana.matola@itc.ac.mz"
    cookies = resposta.headers.getlist("Set-Cookie")
    assert any("itc_talent_hub_session=" in cookie and "HttpOnly" in cookie for cookie in cookies)
    assert any("itc_talent_hub_csrf=" in cookie and "SameSite=Strict" in cookie for cookie in cookies)

    identificador = cliente_auth.get_cookie("itc_talent_hub_session").value
    csrf = cliente_auth.get_cookie("itc_talent_hub_csrf").value
    with app_auth.app_context():
        utilizador = base_dados.session.scalar(base_dados.select(Utilizador))
        sessao = base_dados.session.scalar(base_dados.select(SessaoUtilizador))
        assert utilizador.termos_aceites_em is not None
        assert utilizador.palavra_passe_hash != PALAVRA_PASSE
        assert check_password_hash(utilizador.palavra_passe_hash, PALAVRA_PASSE)
        assert identificador not in {sessao.identificador_hash, sessao.csrf_hash}
        assert csrf not in {sessao.identificador_hash, sessao.csrf_hash}


def test_registo_recusa_campos_inesperados_e_papel_administrador(cliente_auth):
    base = {
        "nome": "Conta Indevida",
        "email": "conta@itc.ac.mz",
        "palavra_passe": PALAVRA_PASSE,
        "papel": "administrador",
        "termos_aceites": True,
    }
    resposta_papel = cliente_auth.post("/api/v1/auth/registo", json=base)
    resposta_campo = cliente_auth.post(
        "/api/v1/auth/registo",
        json={**base, "papel": "estudante", "estado": "activo"},
    )

    assert resposta_papel.status_code == 422
    assert resposta_campo.status_code == 422


def test_login_invalido_nao_revela_email_e_resiste_a_injeccao(cliente_auth):
    resposta_email = _login(cliente_auth, "inexistente@itc.ac.mz", "Errada-2026-ITC")
    resposta_injeccao = _login(
        cliente_auth,
        "' OR 1=1 --@itc.ac.mz",
        "Errada-2026-ITC",
    )

    assert resposta_email.status_code == 401
    assert resposta_injeccao.status_code == 401
    assert resposta_email.get_json() == resposta_injeccao.get_json()
    assert "inexistente" not in resposta_email.get_data(as_text=True)


def test_login_bloqueia_depois_do_limite_persistente(cliente_auth):
    respostas = [
        _login(cliente_auth, "limite@itc.ac.mz", "Errada-2026-ITC")
        for _ in range(5)
    ]
    resposta_adicional = _login(
        cliente_auth,
        "limite@itc.ac.mz",
        "Errada-2026-ITC",
    )

    assert [resposta.status_code for resposta in respostas[:4]] == [401] * 4
    assert respostas[4].status_code == 429
    assert resposta_adicional.status_code == 429
    assert resposta_adicional.headers["Retry-After"] == "900"


def test_conta_suspensa_recebe_a_mesma_resposta_generica(app_auth, cliente_auth):
    _criar_utilizador(app_auth, estado=EstadoUtilizador.SUSPENSO)

    resposta = _login(cliente_auth)

    assert resposta.status_code == 401
    assert resposta.get_json()["erro"]["codigo"] == "CREDENCIAIS_INVALIDAS"


def test_sessao_csrf_troca_de_palavra_passe_e_logout(app_auth, cliente_auth):
    @app_auth.get("/api/v1/recurso-protegido")
    @exigir_sessao
    def recurso_protegido():
        return {"dados": {"estado": "disponivel"}, "meta": {}}

    _criar_utilizador(app_auth)
    resposta_login = _login(cliente_auth)
    assert resposta_login.status_code == 200
    assert resposta_login.get_json()["dados"]["utilizador"]["exigir_troca_palavra_passe"] is True
    assert cliente_auth.get("/api/v1/auth/sessao").status_code == 200
    bloqueado_ate_troca = cliente_auth.get("/api/v1/recurso-protegido")
    assert bloqueado_ate_troca.status_code == 403
    assert (
        bloqueado_ate_troca.get_json()["erro"]["codigo"]
        == "TROCA_PALAVRA_PASSE_NECESSARIA"
    )

    sem_csrf = cliente_auth.put(
        "/api/v1/auth/palavra-passe",
        json={
            "palavra_passe_actual": PALAVRA_PASSE,
            "nova_palavra_passe": NOVA_PALAVRA_PASSE,
        },
    )
    assert sem_csrf.status_code == 403

    csrf = cliente_auth.get_cookie("itc_talent_hub_csrf").value
    alterada = cliente_auth.put(
        "/api/v1/auth/palavra-passe",
        json={
            "palavra_passe_actual": PALAVRA_PASSE,
            "nova_palavra_passe": NOVA_PALAVRA_PASSE,
        },
        headers={"X-CSRF-Token": csrf},
    )
    assert alterada.status_code == 200
    assert alterada.get_json()["dados"]["utilizador"]["exigir_troca_palavra_passe"] is False
    assert cliente_auth.get("/api/v1/recurso-protegido").status_code == 200

    csrf_novo = cliente_auth.get_cookie("itc_talent_hub_csrf").value
    logout = cliente_auth.post(
        "/api/v1/auth/logout",
        headers={"X-CSRF-Token": csrf_novo},
    )
    assert logout.status_code == 204
    assert cliente_auth.get("/api/v1/auth/sessao").status_code == 401

    assert _login(cliente_auth, palavra_passe=PALAVRA_PASSE).status_code == 401
    assert _login(cliente_auth, palavra_passe=NOVA_PALAVRA_PASSE).status_code == 200


def test_sessao_expirada_e_invalidada_no_servidor(app_auth, cliente_auth):
    _criar_utilizador(app_auth, exigir_troca=False)
    assert _login(cliente_auth).status_code == 200
    with app_auth.app_context():
        sessao = base_dados.session.scalar(base_dados.select(SessaoUtilizador))
        sessao.expira_em = agora_utc() - timedelta(minutes=1)
        base_dados.session.commit()

    resposta = cliente_auth.get("/api/v1/auth/sessao")

    assert resposta.status_code == 401
    with app_auth.app_context():
        sessao = base_dados.session.scalar(base_dados.select(SessaoUtilizador))
        assert sessao.revogado_em is not None
