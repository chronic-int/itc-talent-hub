"""Regras de autenticação, sessão, CSRF e limitação de tentativas."""

from __future__ import annotations

import hashlib
import hmac
import json
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from functools import wraps
from typing import Callable, ParamSpec, TypeVar

from flask import Response, current_app, g, request
from sqlalchemy import delete, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import joinedload
from werkzeug.security import check_password_hash, generate_password_hash

from backend.aplicacao.erros import resposta_erro
from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.auditoria import RegistoAuditoria
from backend.aplicacao.modelos.base import agora_utc
from backend.aplicacao.modelos.enums import (
    EstadoUtilizador,
    PapelUtilizador,
    ResultadoAuditoria,
)
from backend.aplicacao.modelos.limite_autenticacao import LimiteAutenticacao
from backend.aplicacao.modelos.sessao import SessaoUtilizador
from backend.aplicacao.modelos.utilizador import Utilizador


P = ParamSpec("P")
R = TypeVar("R")
HASH_SIMULADO = generate_password_hash(
    "credencial-simulada-2026",
    method="scrypt",
)
ENDPOINTS_PERMITIDOS_DURANTE_TROCA = {
    "auth.consultar_sessao",
    "auth.mudar_palavra_passe",
    "auth.logout",
}


@dataclass(frozen=True)
class TokensSessao:
    identificador: str
    csrf: str
    expira_em: datetime


@dataclass(frozen=True)
class ResultadoAutenticacao:
    utilizador: Utilizador | None = None
    tokens: TokensSessao | None = None
    bloqueado: bool = False


def _hash(valor: str) -> str:
    return hashlib.sha256(valor.encode("utf-8")).hexdigest()


def _hmac(valor: str) -> str:
    segredo = str(current_app.config["SECRET_KEY"]).encode("utf-8")
    return hmac.new(segredo, valor.encode("utf-8"), hashlib.sha256).hexdigest()


def _com_fuso_utc(valor: datetime) -> datetime:
    if valor.tzinfo is None:
        return valor.replace(tzinfo=timezone.utc)
    return valor.astimezone(timezone.utc)


def _endereco_ip() -> str:
    return request.remote_addr or "desconhecido"


def _endereco_ip_hash() -> str:
    return _hmac(f"ip:{_endereco_ip()}")


def _chave_limite(email: str) -> str:
    return _hmac(f"login:{email}:{_endereco_ip()}")


def _criar_registo_auditoria(
    accao: str,
    resultado: ResultadoAuditoria,
    utilizador_id: int | None = None,
    motivo: str | None = None,
) -> None:
    detalhes = json.dumps({"motivo": motivo}, ensure_ascii=False) if motivo else None
    base_dados.session.add(
        RegistoAuditoria(
            utilizador_id=utilizador_id,
            accao=accao,
            entidade="autenticacao",
            entidade_id=utilizador_id,
            resultado=resultado,
            detalhes=detalhes,
            endereco_ip_hash=_endereco_ip_hash(),
        )
    )


def _revogar_sessoes_activas(utilizador_id: int, instante: datetime) -> None:
    base_dados.session.execute(
        update(SessaoUtilizador)
        .where(
            SessaoUtilizador.utilizador_id == utilizador_id,
            SessaoUtilizador.revogado_em.is_(None),
        )
        .values(revogado_em=instante)
    )


def _criar_sessao(utilizador: Utilizador, instante: datetime) -> TokensSessao:
    _revogar_sessoes_activas(utilizador.id, instante)
    identificador = secrets.token_urlsafe(32)
    csrf = secrets.token_urlsafe(32)
    expira_em = instante + timedelta(
        minutes=current_app.config["DURACAO_SESSAO_MINUTOS"]
    )
    base_dados.session.add(
        SessaoUtilizador(
            utilizador_id=utilizador.id,
            identificador_hash=_hash(identificador),
            csrf_hash=_hash(csrf),
            criado_em=instante,
            expira_em=expira_em,
            agente_utilizador=request.user_agent.string[:300] or None,
            endereco_ip_hash=_endereco_ip_hash(),
        )
    )
    return TokensSessao(identificador, csrf, expira_em)


def _obter_limite(chave_hash: str) -> LimiteAutenticacao | None:
    return base_dados.session.scalar(
        select(LimiteAutenticacao)
        .where(LimiteAutenticacao.chave_hash == chave_hash)
        .with_for_update()
    )


def _limite_esta_activo(
    limite: LimiteAutenticacao | None,
    instante: datetime,
) -> bool:
    return bool(
        limite
        and limite.bloqueado_ate
        and _com_fuso_utc(limite.bloqueado_ate) > instante
    )


def _registar_falha_login(
    chave_hash: str,
    instante: datetime,
    utilizador_id: int | None,
) -> bool:
    limite = _obter_limite(chave_hash)
    janela = timedelta(minutes=current_app.config["JANELA_TENTATIVAS_MINUTOS"])
    if limite is None:
        limite = LimiteAutenticacao(
            chave_hash=chave_hash,
            tentativas=0,
            janela_inicio=instante,
        )
        base_dados.session.add(limite)
        try:
            base_dados.session.flush()
        except IntegrityError:
            # Um pedido concorrente pode ter criado a mesma chave entre a
            # leitura e a inserção. Recomeçamos sob bloqueio sem perder a
            # tentativa que acabou de ocorrer.
            base_dados.session.rollback()
            limite = _obter_limite(chave_hash)
            if limite is None:
                raise
    elif instante - _com_fuso_utc(limite.janela_inicio) >= janela:
        limite.tentativas = 0
        limite.janela_inicio = instante
        limite.bloqueado_ate = None

    limite.tentativas += 1
    bloqueado = limite.tentativas >= current_app.config["LIMITE_TENTATIVAS_LOGIN"]
    if bloqueado:
        limite.bloqueado_ate = instante + timedelta(
            minutes=current_app.config["BLOQUEIO_LOGIN_MINUTOS"]
        )
    _criar_registo_auditoria(
        "login_falhado",
        ResultadoAuditoria.FALHA,
        utilizador_id=utilizador_id,
        motivo="credenciais_ou_estado",
    )
    base_dados.session.commit()
    return bloqueado


def registar_utilizador(
    nome: str,
    email: str,
    palavra_passe: str,
    papel: PapelUtilizador,
) -> ResultadoAutenticacao:
    instante = agora_utc()
    utilizador = Utilizador(
        nome=nome,
        email_normalizado=email,
        palavra_passe_hash=generate_password_hash(palavra_passe, method="scrypt"),
        papel=papel,
        estado=EstadoUtilizador.ACTIVO,
        exigir_troca_palavra_passe=False,
        termos_aceites_em=instante,
    )
    try:
        base_dados.session.add(utilizador)
        base_dados.session.flush()
        tokens = _criar_sessao(utilizador, instante)
        _criar_registo_auditoria(
            "registo_concluido",
            ResultadoAuditoria.SUCESSO,
            utilizador_id=utilizador.id,
        )
        base_dados.session.commit()
    except IntegrityError:
        base_dados.session.rollback()
        return ResultadoAutenticacao()
    return ResultadoAutenticacao(utilizador=utilizador, tokens=tokens)


def autenticar_utilizador(email: str, palavra_passe: str) -> ResultadoAutenticacao:
    instante = agora_utc()
    chave_limite = _chave_limite(email)
    limite = _obter_limite(chave_limite)
    if _limite_esta_activo(limite, instante):
        base_dados.session.rollback()
        return ResultadoAutenticacao(bloqueado=True)

    utilizador = base_dados.session.scalar(
        select(Utilizador).where(Utilizador.email_normalizado == email)
    )
    hash_guardado = utilizador.palavra_passe_hash if utilizador else HASH_SIMULADO
    try:
        palavra_passe_valida = check_password_hash(hash_guardado, palavra_passe)
    except ValueError:
        palavra_passe_valida = False
    conta_activa = bool(utilizador and utilizador.estado is EstadoUtilizador.ACTIVO)
    if not palavra_passe_valida or not conta_activa:
        bloqueado = _registar_falha_login(
            chave_limite,
            instante,
            utilizador.id if utilizador else None,
        )
        return ResultadoAutenticacao(bloqueado=bloqueado)

    base_dados.session.execute(
        delete(LimiteAutenticacao).where(
            LimiteAutenticacao.chave_hash == chave_limite
        )
    )
    tokens = _criar_sessao(utilizador, instante)
    _criar_registo_auditoria(
        "login_concluido",
        ResultadoAuditoria.SUCESSO,
        utilizador_id=utilizador.id,
    )
    base_dados.session.commit()
    return ResultadoAutenticacao(utilizador=utilizador, tokens=tokens)


def obter_sessao_actual() -> SessaoUtilizador | None:
    identificador = request.cookies.get(current_app.config["SESSION_COOKIE_NAME"])
    if not identificador:
        return None
    sessao = base_dados.session.scalar(
        select(SessaoUtilizador)
        .options(joinedload(SessaoUtilizador.utilizador))
        .where(SessaoUtilizador.identificador_hash == _hash(identificador))
    )
    if sessao is None:
        return None

    instante = agora_utc()
    invalida = (
        sessao.revogado_em is not None
        or _com_fuso_utc(sessao.expira_em) <= instante
        or sessao.utilizador.estado is not EstadoUtilizador.ACTIVO
    )
    if invalida:
        if sessao.revogado_em is None:
            sessao.revogado_em = instante
            base_dados.session.commit()
        return None

    if (
        sessao.ultimo_uso_em is None
        or instante - _com_fuso_utc(sessao.ultimo_uso_em) >= timedelta(minutes=5)
    ):
        sessao.ultimo_uso_em = instante
        base_dados.session.commit()
    return sessao


def exigir_sessao(funcao: Callable[P, R]) -> Callable[P, R]:
    @wraps(funcao)
    def protegida(*args: P.args, **kwargs: P.kwargs):
        sessao = obter_sessao_actual()
        if sessao is None:
            return resposta_erro(
                "AUTENTICACAO_NECESSARIA",
                "Inicie sessão para continuar.",
                401,
            )
        g.sessao_utilizador = sessao
        g.utilizador_actual = sessao.utilizador
        if (
            sessao.utilizador.exigir_troca_palavra_passe
            and request.endpoint not in ENDPOINTS_PERMITIDOS_DURANTE_TROCA
        ):
            return resposta_erro(
                "TROCA_PALAVRA_PASSE_NECESSARIA",
                "Altere a palavra-passe temporária para continuar.",
                403,
            )
        return funcao(*args, **kwargs)

    return protegida


def exigir_csrf(funcao: Callable[P, R]) -> Callable[P, R]:
    @wraps(funcao)
    def protegida(*args: P.args, **kwargs: P.kwargs):
        token_cabecalho = request.headers.get("X-CSRF-Token", "")
        token_cookie = request.cookies.get(current_app.config["CSRF_COOKIE_NAME"], "")
        sessao: SessaoUtilizador = g.sessao_utilizador
        valido = (
            bool(token_cabecalho)
            and bool(token_cookie)
            and hmac.compare_digest(token_cabecalho, token_cookie)
            and hmac.compare_digest(_hash(token_cabecalho), sessao.csrf_hash)
        )
        if not valido:
            return resposta_erro(
                "CSRF_INVALIDO",
                "O pedido de segurança expirou ou não é válido.",
                403,
            )
        return funcao(*args, **kwargs)

    return protegida


def alterar_palavra_passe(
    utilizador: Utilizador,
    palavra_passe_actual: str,
    nova_palavra_passe: str,
) -> TokensSessao | None:
    if not check_password_hash(utilizador.palavra_passe_hash, palavra_passe_actual):
        return None
    instante = agora_utc()
    utilizador.palavra_passe_hash = generate_password_hash(
        nova_palavra_passe,
        method="scrypt",
    )
    utilizador.exigir_troca_palavra_passe = False
    tokens = _criar_sessao(utilizador, instante)
    _criar_registo_auditoria(
        "palavra_passe_alterada",
        ResultadoAuditoria.SUCESSO,
        utilizador_id=utilizador.id,
    )
    base_dados.session.commit()
    return tokens


def terminar_sessao(sessao: SessaoUtilizador) -> None:
    sessao.revogado_em = agora_utc()
    _criar_registo_auditoria(
        "logout_concluido",
        ResultadoAuditoria.SUCESSO,
        utilizador_id=sessao.utilizador_id,
    )
    base_dados.session.commit()


def definir_cookies_sessao(resposta: Response, tokens: TokensSessao) -> None:
    duracao = current_app.config["DURACAO_SESSAO_MINUTOS"] * 60
    seguro = current_app.config["SESSION_COOKIE_SECURE"]
    resposta.set_cookie(
        current_app.config["SESSION_COOKIE_NAME"],
        tokens.identificador,
        max_age=duracao,
        httponly=True,
        secure=seguro,
        samesite="Lax",
        path="/",
    )
    resposta.set_cookie(
        current_app.config["CSRF_COOKIE_NAME"],
        tokens.csrf,
        max_age=duracao,
        httponly=False,
        secure=seguro,
        samesite="Strict",
        path="/",
    )


def limpar_cookies_sessao(resposta: Response) -> None:
    resposta.delete_cookie(
        current_app.config["SESSION_COOKIE_NAME"],
        path="/",
    )
    resposta.delete_cookie(
        current_app.config["CSRF_COOKIE_NAME"],
        path="/",
    )
