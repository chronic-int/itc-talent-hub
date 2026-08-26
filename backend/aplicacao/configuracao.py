"""Configuração da aplicação obtida exclusivamente do ambiente."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from sqlalchemy.engine import URL, make_url


AMBIENTES_PERMITIDOS = {"development", "testing", "production"}
TAMANHO_MINIMO_SEGREDO = 32
PREFIXOS_SEGREDO_EXEMPLO = ("replace-", "generate-")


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

    origem_frontend = str(
        valores.get("FRONTEND_ORIGIN")
        or os.getenv("FRONTEND_ORIGIN", "http://127.0.0.1:8765")
    )
    if ambiente == "production" and not origem_frontend.startswith("https://"):
        raise ErroConfiguracao("FRONTEND_ORIGIN deve usar HTTPS em produção.")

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
        "FRONTEND_ORIGIN": origem_frontend,
    }
    configuracao.update(valores)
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
    if caminho_ca:
        caminho_resolvido = Path(caminho_ca).expanduser().resolve()
        if not caminho_resolvido.is_file():
            raise ErroConfiguracao("DB_CA_CERT_PATH não aponta para um ficheiro válido.")
        argumentos_ligacao["ssl"] = {
            "ca": str(caminho_resolvido),
            "check_hostname": True,
        }
    elif ambiente == "production":
        raise ErroConfiguracao("DB_CA_CERT_PATH é obrigatório em produção.")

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
