"""Configuração da aplicação obtida exclusivamente do ambiente."""

from __future__ import annotations

import base64
import binascii
import os
import ssl
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit

from sqlalchemy.engine import URL, make_url


AMBIENTES_PERMITIDOS = {"development", "testing", "production"}
TAMANHO_MINIMO_SEGREDO = 32
PREFIXOS_SEGREDO_EXEMPLO = ("replace-", "generate-")
METODOS_CORS_PERMITIDOS = ("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
CABECALHOS_CORS_PERMITIDOS = ("Content-Type", "X-CSRF-Token", "X-Request-ID")


class ErroConfiguracao(RuntimeError):
    """Indica uma configuração ausente ou insegura."""


def criar_configuracao(sobrescritas: dict[str, Any] | None = None) -> dict[str, Any]:
    """Constrói a configuração e falha cedo perante valores inseguros."""

    valores = dict(sobrescritas or {})
    ambiente = str(valores.get("APP_ENV") or os.getenv("APP_ENV", "development")).lower()
    if ambiente not in AMBIENTES_PERMITIDOS:
        raise ErroConfiguracao(
            "APP_ENV deve ser development, testing ou production."
        )

    em_testes = bool(valores.get("TESTING", ambiente == "testing"))
    segredo = valores.get("SECRET_KEY") or os.getenv("SECRET_KEY")
    if not segredo:
        raise ErroConfiguracao("SECRET_KEY é obrigatória.")
    if not em_testes and len(str(segredo)) < TAMANHO_MINIMO_SEGREDO:
        raise ErroConfiguracao(
            f"SECRET_KEY deve possuir pelo menos {TAMANHO_MINIMO_SEGREDO} caracteres."
        )
    if not em_testes and str(segredo).lower().startswith(PREFIXOS_SEGREDO_EXEMPLO):
        raise ErroConfiguracao("SECRET_KEY ainda contém o valor de exemplo.")

    url_base_dados = valores.get("SQLALCHEMY_DATABASE_URI") or _criar_url_base_dados()
    opcoes_motor = valores.get("SQLALCHEMY_ENGINE_OPTIONS")
    if opcoes_motor is None:
        opcoes_motor = _criar_opcoes_motor(url_base_dados, ambiente)

    origens_frontend = _ler_origens_frontend(valores, ambiente)
    hosts_confiaveis = _ler_hosts_confiaveis(valores, ambiente)

    configuracao: dict[str, Any] = {
        "APP_ENV": ambiente,
        "DEBUG": ambiente == "development" and not em_testes and _ler_booleano("APP_DEBUG", False),
        "TESTING": em_testes,
        "SECRET_KEY": segredo,
        "SQLALCHEMY_DATABASE_URI": url_base_dados,
        "SQLALCHEMY_ENGINE_OPTIONS": opcoes_motor,
        "SQLALCHEMY_TRACK_MODIFICATIONS": False,
        "MAX_CONTENT_LENGTH": _ler_megabytes("MAX_CONTENT_LENGTH_MB", 5) * 1024 * 1024,
        "SESSION_COOKIE_HTTPONLY": True,
        "SESSION_COOKIE_SECURE": ambiente == "production",
        "SESSION_COOKIE_SAMESITE": "Lax",
        "SESSION_COOKIE_NAME": "itc_talent_hub_session",
        "SESSION_COOKIE_PATH": "/",
        "CSRF_COOKIE_NAME": "itc_talent_hub_csrf",
        "DURACAO_SESSAO_MINUTOS": _ler_inteiro(
            "DURACAO_SESSAO_MINUTOS", 120, 15, 1440
        ),
        "LIMITE_TENTATIVAS_LOGIN": _ler_inteiro(
            "LIMITE_TENTATIVAS_LOGIN", 5, 3, 20
        ),
        "JANELA_TENTATIVAS_MINUTOS": _ler_inteiro(
            "JANELA_TENTATIVAS_MINUTOS", 15, 1, 60
        ),
        "BLOQUEIO_LOGIN_MINUTOS": _ler_inteiro(
            "BLOQUEIO_LOGIN_MINUTOS", 15, 1, 1440
        ),
        "PREFERRED_URL_SCHEME": "https" if ambiente == "production" else "http",
        "TRUSTED_HOSTS": hosts_confiaveis,
        "ORIGENS_FRONTEND": origens_frontend,
        "FRONTEND_ORIGIN": origens_frontend[0],
        "METODOS_CORS_PERMITIDOS": METODOS_CORS_PERMITIDOS,
        "CABECALHOS_CORS_PERMITIDOS": CABECALHOS_CORS_PERMITIDOS,
        "USAR_PROXY_CONFIAVEL": _resolver_proxy_confiavel(valores),
    }
    return configuracao


def _criar_url_base_dados() -> URL:
    url_completa = os.getenv("DATABASE_URL")
    if url_completa:
        url = make_url(url_completa)
        if url.get_backend_name() == "mysql":
            url = url.set(drivername="mysql+pymysql")
        if url.get_backend_name() != "mysql":
            raise ErroConfiguracao("DATABASE_URL deve apontar para MySQL.")
        return url

    campos = {
        "host": os.getenv("DB_HOST"),
        "port": os.getenv("DB_PORT", "3306"),
        "database": os.getenv("DB_NAME"),
        "username": os.getenv("DB_USER"),
        "password": os.getenv("DB_PASSWORD"),
    }
    nomes_variaveis = {
        "host": "DB_HOST",
        "port": "DB_PORT",
        "database": "DB_NAME",
        "username": "DB_USER",
        "password": "DB_PASSWORD",
    }
    ausentes = [nomes_variaveis[nome] for nome, valor in campos.items() if not valor]
    if ausentes:
        nomes = ", ".join(ausentes)
        raise ErroConfiguracao(f"Configuração MySQL incompleta: {nomes}.")

    try:
        porto = int(str(campos["port"]))
    except ValueError as erro:
        raise ErroConfiguracao("DB_PORT deve ser um número inteiro.") from erro
    if not 1 <= porto <= 65535:
        raise ErroConfiguracao("DB_PORT deve estar entre 1 e 65535.")

    return URL.create(
        "mysql+pymysql",
        username=str(campos["username"]),
        password=str(campos["password"]),
        host=str(campos["host"]),
        port=porto,
        database=str(campos["database"]),
        query={"charset": "utf8mb4"},
    )


def _criar_opcoes_motor(url_base_dados: str | URL, ambiente: str) -> dict[str, Any]:
    url = make_url(url_base_dados)
    if url.get_backend_name() != "mysql":
        return {}

    argumentos_ligacao: dict[str, Any] = {
        "connect_timeout": 10,
        "read_timeout": 15,
        "write_timeout": 15,
    }
    caminho_ca = os.getenv("DB_CA_CERT_PATH")
    certificado_base64 = os.getenv("DB_CA_CERT_BASE64")
    if caminho_ca and certificado_base64:
        raise ErroConfiguracao(
            "Defina apenas DB_CA_CERT_PATH ou DB_CA_CERT_BASE64, não ambos."
        )
    if caminho_ca:
        caminho_resolvido = Path(caminho_ca).expanduser().resolve()
        if not caminho_resolvido.is_file():
            raise ErroConfiguracao("DB_CA_CERT_PATH não aponta para um ficheiro válido.")
        argumentos_ligacao["ssl"] = {
            "ca": str(caminho_resolvido),
            "check_hostname": True,
        }
    elif certificado_base64:
        argumentos_ligacao["ssl"] = _criar_contexto_ssl(certificado_base64)
    elif ambiente == "production":
        raise ErroConfiguracao(
            "DB_CA_CERT_PATH ou DB_CA_CERT_BASE64 é obrigatório em produção."
        )

    return {
        "pool_pre_ping": True,
        "pool_recycle": 300,
        "pool_size": _ler_inteiro("DB_POOL_SIZE", 3, 1, 10),
        "max_overflow": _ler_inteiro("DB_MAX_OVERFLOW", 2, 0, 10),
        "pool_timeout": _ler_inteiro("DB_POOL_TIMEOUT", 10, 1, 60),
        "connect_args": argumentos_ligacao,
    }


def _ler_megabytes(nome: str, padrao: int) -> int:
    return _ler_inteiro(nome, padrao, 1, 20)


def _ler_inteiro(nome: str, padrao: int, minimo: int, maximo: int) -> int:
    valor = os.getenv(nome, str(padrao))
    try:
        numero = int(valor)
    except ValueError as erro:
        raise ErroConfiguracao(f"{nome} deve ser um número inteiro.") from erro
    if not minimo <= numero <= maximo:
        raise ErroConfiguracao(f"{nome} deve estar entre {minimo} e {maximo}.")
    return numero


def _ler_booleano(nome: str, padrao: bool) -> bool:
    valor = os.getenv(nome)
    if valor is None:
        return padrao
    normalizado = valor.strip().lower()
    if normalizado in {"1", "true", "sim"}:
        return True
    if normalizado in {"0", "false", "nao"}:
        return False
    raise ErroConfiguracao(f"{nome} deve ser true ou false.")


def _criar_contexto_ssl(certificado_base64: str) -> ssl.SSLContext:
    try:
        certificado = base64.b64decode(
            certificado_base64.strip(),
            validate=True,
        ).decode("ascii")
    except (binascii.Error, UnicodeDecodeError) as erro:
        raise ErroConfiguracao("DB_CA_CERT_BASE64 não contém Base64 válido.") from erro
    if not (
        certificado.startswith("-----BEGIN CERTIFICATE-----")
        and certificado.rstrip().endswith("-----END CERTIFICATE-----")
    ):
        raise ErroConfiguracao("DB_CA_CERT_BASE64 não contém um certificado PEM válido.")

    try:
        contexto = ssl.create_default_context(cadata=certificado)
    except ssl.SSLError as erro:
        raise ErroConfiguracao("DB_CA_CERT_BASE64 contém um certificado inválido.") from erro
    contexto.check_hostname = True
    contexto.verify_mode = ssl.CERT_REQUIRED
    return contexto


def _ler_origens_frontend(
    valores: dict[str, Any],
    ambiente: str,
) -> tuple[str, ...]:
    valor = str(
        valores.get("FRONTEND_ORIGINS")
        or valores.get("FRONTEND_ORIGIN")
        or os.getenv("FRONTEND_ORIGINS")
        or os.getenv("FRONTEND_ORIGIN", "http://127.0.0.1:8765")
    )
    candidatos = [item.strip().rstrip("/") for item in valor.split(",") if item.strip()]
    if os.getenv("VERCEL") == "1":
        candidatos.extend(
            f"https://{host.strip()}"
            for host in (
                os.getenv("VERCEL_URL", ""),
                os.getenv("VERCEL_PROJECT_PRODUCTION_URL", ""),
            )
            if host.strip()
        )
    origens = tuple(dict.fromkeys(candidatos))
    if not origens:
        raise ErroConfiguracao("FRONTEND_ORIGIN deve possuir pelo menos uma origem.")

    for origem in origens:
        try:
            partes = urlsplit(origem)
            porto = partes.port
        except ValueError as erro:
            raise ErroConfiguracao(
                "FRONTEND_ORIGIN deve conter apenas uma origem HTTP válida."
            ) from erro
        if (
            partes.scheme not in {"http", "https"}
            or not partes.netloc
            or not partes.hostname
            or partes.path
            or partes.query
            or partes.fragment
            or partes.username
            or partes.password
            or any(caracter.isspace() for caracter in origem)
            or porto is not None and not 1 <= porto <= 65535
        ):
            raise ErroConfiguracao("FRONTEND_ORIGIN deve conter apenas uma origem HTTP válida.")
        if ambiente == "production" and partes.scheme != "https":
            raise ErroConfiguracao("FRONTEND_ORIGIN deve usar HTTPS em produção.")
    return origens


def _ler_hosts_confiaveis(
    valores: dict[str, Any],
    ambiente: str,
) -> tuple[str, ...] | None:
    valor = str(valores.get("TRUSTED_HOSTS") or os.getenv("TRUSTED_HOSTS", ""))
    candidatos = [item.strip() for item in valor.split(",") if item.strip()]
    if os.getenv("VERCEL") == "1":
        candidatos.extend(
            host.strip()
            for host in (
                os.getenv("VERCEL_URL", ""),
                os.getenv("VERCEL_PROJECT_PRODUCTION_URL", ""),
            )
            if host.strip()
        )
    for host in candidatos:
        try:
            partes = urlsplit(f"//{host}")
            porto = partes.port
        except ValueError as erro:
            raise ErroConfiguracao("TRUSTED_HOSTS contém um host inválido.") from erro
        if (
            not partes.hostname
            or partes.path
            or partes.query
            or partes.fragment
            or partes.username
            or partes.password
            or "://" in host
            or any(caracter.isspace() for caracter in host)
            or porto is not None and not 1 <= porto <= 65535
        ):
            raise ErroConfiguracao("TRUSTED_HOSTS contém um host inválido.")
    hosts = tuple(dict.fromkeys(candidatos))
    if ambiente == "production" and not hosts:
        raise ErroConfiguracao("TRUSTED_HOSTS é obrigatório em produção.")
    return hosts or None


def _resolver_proxy_confiavel(valores: dict[str, Any]) -> bool:
    if "USAR_PROXY_CONFIAVEL" in valores:
        valor = valores["USAR_PROXY_CONFIAVEL"]
        if isinstance(valor, bool):
            return valor
        normalizado = str(valor).strip().lower()
        if normalizado in {"1", "true", "sim"}:
            return True
        if normalizado in {"0", "false", "nao"}:
            return False
        raise ErroConfiguracao("USAR_PROXY_CONFIAVEL deve ser true ou false.")
    return _ler_booleano("TRUST_PROXY_HEADERS", os.getenv("VERCEL") == "1")
