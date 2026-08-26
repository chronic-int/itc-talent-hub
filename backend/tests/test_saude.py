"""Contrato público dos endpoints operacionais."""

from flask import request
from sqlalchemy.exc import OperationalError

from backend.aplicacao.extensoes import base_dados


def test_saude_nao_depende_da_base_de_dados(cliente, monkeypatch):
    def falhar_se_consultar(*args, **kwargs):
        raise AssertionError("O endpoint de saúde não deve consultar a base de dados.")

    monkeypatch.setattr(base_dados.session, "execute", falhar_se_consultar)

    resposta = cliente.get("/api/v1/saude")

    assert resposta.status_code == 200
    assert resposta.get_json() == {
        "dados": {
            "estado": "activo",
            "servico": "itc-talent-hub-api",
        },
        "meta": {},
    }
    assert resposta.headers["Cache-Control"] == "no-store"
    assert resposta.headers["X-Content-Type-Options"] == "nosniff"
    assert len(resposta.headers["X-Request-ID"]) == 32


def test_prontidao_confirma_a_base_de_dados(cliente):
    resposta = cliente.get("/api/v1/pronto")

    assert resposta.status_code == 200
    assert resposta.get_json()["dados"]["dependencias"]["base_dados"] == "disponivel"


def test_prontidao_nao_expoe_detalhes_da_falha(cliente, monkeypatch):
    def falhar_ligacao(*args, **kwargs):
        raise OperationalError("SELECT 1", {}, Exception("host-secreto:3306"))

    monkeypatch.setattr(base_dados.session, "execute", falhar_ligacao)

    resposta = cliente.get("/api/v1/pronto")
    conteudo = resposta.get_data(as_text=True)

    assert resposta.status_code == 503
    assert resposta.get_json()["erro"]["codigo"] == "DEPENDENCIA_INDISPONIVEL"
    assert "host-secreto" not in conteudo
    assert "SELECT 1" not in conteudo


def test_rota_inexistente_usa_envelope_de_erro(cliente):
    resposta = cliente.get("/api/v1/inexistente")

    assert resposta.status_code == 404
    assert resposta.get_json() == {
        "erro": {
            "codigo": "RECURSO_NAO_ENCONTRADO",
            "mensagem": "O recurso pedido não existe.",
            "campos": {},
        }
    }


def test_metodo_nao_permitido_usa_envelope_de_erro(cliente):
    resposta = cliente.post("/api/v1/saude")

    assert resposta.status_code == 405
    assert resposta.get_json()["erro"]["codigo"] == "METODO_NAO_PERMITIDO"


def test_erro_interno_nao_expoe_excepcao(app, cliente):
    @app.get("/api/v1/falha-controlada")
    def falhar():
        raise RuntimeError("caminho-interno-e-segredo")

    resposta = cliente.get("/api/v1/falha-controlada")
    conteudo = resposta.get_data(as_text=True)

    assert resposta.status_code == 500
    assert resposta.get_json()["erro"]["codigo"] == "ERRO_INTERNO"
    assert "caminho-interno-e-segredo" not in conteudo


def test_pedido_demasiado_grande_e_recusado(app, cliente):
    app.config["MAX_CONTENT_LENGTH"] = 16

    @app.post("/api/v1/carga-controlada")
    def receber_carga():
        request.get_data()
        return {"dados": {}, "meta": {}}

    resposta = cliente.post(
        "/api/v1/carga-controlada",
        data="conteudo-superior-ao-limite",
        content_type="text/plain",
    )

    assert resposta.status_code == 413
    assert resposta.get_json()["erro"]["codigo"] == "PEDIDO_DEMASIADO_GRANDE"
