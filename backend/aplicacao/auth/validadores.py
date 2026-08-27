"""Validação estrita das fronteiras públicas de autenticação."""

from __future__ import annotations

import re
import unicodedata
from typing import Any

from backend.aplicacao.modelos.enums import PapelUtilizador


PADRAO_EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
PAPEIS_REGISTO = {
    PapelUtilizador.ESTUDANTE,
    PapelUtilizador.EMPRESA,
    PapelUtilizador.MENTOR,
}


class ErroValidacao(ValueError):
    def __init__(self, campos: dict[str, str]):
        super().__init__("Dados de autenticação inválidos.")
        self.campos = campos


def exigir_objecto_json(conteudo: Any) -> dict[str, Any]:
    if not isinstance(conteudo, dict):
        raise ErroValidacao({"pedido": "Envie um objecto JSON válido."})
    return conteudo


def rejeitar_campos_inesperados(
    conteudo: dict[str, Any],
    permitidos: set[str],
) -> None:
    inesperados = sorted(set(conteudo) - permitidos)
    if inesperados:
        raise ErroValidacao(
            {"pedido": "O pedido contém campos não permitidos."}
        )


def normalizar_email(valor: Any) -> str:
    email = unicodedata.normalize("NFKC", str(valor or "")).strip().lower()
    if len(email) > 254 or not PADRAO_EMAIL.fullmatch(email):
        raise ErroValidacao({"email": "Introduza um endereço de email válido."})
    return email


def normalizar_nome(valor: Any) -> str:
    nome = " ".join(unicodedata.normalize("NFKC", str(valor or "")).split())
    if not 3 <= len(nome) <= 160 or any(ord(caractere) < 32 for caractere in nome):
        raise ErroValidacao(
            {"nome": "O nome deve possuir entre 3 e 160 caracteres."}
        )
    return nome


def validar_papel(valor: Any) -> PapelUtilizador:
    try:
        papel = PapelUtilizador(str(valor or ""))
    except ValueError as erro:
        raise ErroValidacao({"papel": "Seleccione um perfil permitido."}) from erro
    if papel not in PAPEIS_REGISTO:
        raise ErroValidacao({"papel": "Seleccione um perfil permitido."})
    return papel


def validar_palavra_passe(valor: Any, email: str = "") -> str:
    if not isinstance(valor, str):
        raise ErroValidacao({"palavra_passe": "A palavra-passe não é válida."})
    if not 12 <= len(valor) <= 128:
        raise ErroValidacao(
            {"palavra_passe": "Use entre 12 e 128 caracteres."}
        )
    if not any(caractere.isalpha() for caractere in valor) or not any(
        caractere.isdigit() for caractere in valor
    ):
        raise ErroValidacao(
            {"palavra_passe": "Inclua pelo menos uma letra e um número."}
        )
    prefixo_email = email.partition("@")[0]
    if prefixo_email and len(prefixo_email) >= 4 and prefixo_email in valor.lower():
        raise ErroValidacao(
            {"palavra_passe": "A palavra-passe não deve conter o email."}
        )
    return valor
