"""Comandos operacionais que não recebem segredos pela linha de comandos."""

from __future__ import annotations

import os
import re
import secrets
import stat
import string
from pathlib import Path

import click
from flask import Flask
from flask.cli import with_appcontext
from sqlalchemy.exc import SQLAlchemyError
from werkzeug.security import generate_password_hash

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.enums import EstadoUtilizador, PapelUtilizador
from backend.aplicacao.modelos.utilizador import Utilizador


EMAIL_ADMIN_PADRAO = "admin@itctalenthub.local"
NOME_ADMIN_PADRAO = "Administrador ITC"
PADRAO_EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def _gerar_palavra_passe_temporaria(comprimento: int = 24) -> str:
    gerador = secrets.SystemRandom()
    obrigatorios = [
        gerador.choice(string.ascii_uppercase),
        gerador.choice(string.ascii_lowercase),
        gerador.choice(string.digits),
        gerador.choice("!@#$%_-+"),
    ]
    alfabeto = string.ascii_letters + string.digits + "!@#$%_-+"
    restantes = [gerador.choice(alfabeto) for _ in range(comprimento - len(obrigatorios))]
    caracteres = obrigatorios + restantes
    gerador.shuffle(caracteres)
    return "".join(caracteres)


def _escrever_credenciais(caminho: Path, email: str, palavra_passe: str) -> None:
    caminho.parent.mkdir(parents=True, exist_ok=True)
    conteudo = (
        "Credenciais do administrador inicial — ITC Talent Hub\n\n"
        f"Email: {email}\n"
        f"Palavra-passe temporária: {palavra_passe}\n\n"
        "Altere esta palavra-passe no primeiro acesso e elimine este ficheiro depois.\n"
    )
    with caminho.open("x", encoding="utf-8", newline="\n") as ficheiro:
        ficheiro.write(conteudo)
    try:
        os.chmod(caminho, stat.S_IRUSR | stat.S_IWUSR)
    except OSError:
        # O directório continua ignorado pelo Git mesmo quando o sistema não aceita POSIX chmod.
        pass


@click.command("criar-admin-inicial")
@click.option("--email", default=EMAIL_ADMIN_PADRAO, show_default=True)
@click.option("--nome", default=NOME_ADMIN_PADRAO, show_default=True)
@click.option(
    "--ficheiro",
    type=click.Path(path_type=Path, dir_okay=False),
    default=Path("secrets/admin-inicial.txt"),
    show_default=True,
)
@with_appcontext
def criar_admin_inicial(email: str, nome: str, ficheiro: Path) -> None:
    """Cria uma conta administrativa e guarda o segredo apenas num ficheiro local."""

    email_normalizado = email.strip().lower()
    nome_normalizado = " ".join(nome.split())
    if not PADRAO_EMAIL.fullmatch(email_normalizado) or len(email_normalizado) > 254:
        raise click.ClickException("O email indicado não é válido.")
    if not nome_normalizado or len(nome_normalizado) > 160:
        raise click.ClickException("O nome deve possuir entre 1 e 160 caracteres.")

    caminho = ficheiro.resolve()
    if caminho.exists():
        raise click.ClickException("O ficheiro de credenciais já existe; não foi alterado.")

    existente = base_dados.session.scalar(
        base_dados.select(Utilizador).where(
            Utilizador.email_normalizado == email_normalizado
        )
    )
    if existente is not None:
        raise click.ClickException("Já existe um utilizador com o email indicado.")

    palavra_passe = _gerar_palavra_passe_temporaria()
    _escrever_credenciais(caminho, email_normalizado, palavra_passe)
    try:
        administrador = Utilizador(
            nome=nome_normalizado,
            email_normalizado=email_normalizado,
            palavra_passe_hash=generate_password_hash(palavra_passe, method="scrypt"),
            papel=PapelUtilizador.ADMINISTRADOR,
            estado=EstadoUtilizador.ACTIVO,
            exigir_troca_palavra_passe=True,
        )
        base_dados.session.add(administrador)
        base_dados.session.commit()
    except SQLAlchemyError as erro:
        base_dados.session.rollback()
        caminho.unlink(missing_ok=True)
        raise click.ClickException("Não foi possível criar o administrador.") from erro

    click.echo(f"Administrador criado. Credenciais guardadas apenas em: {caminho}")


def registar_comandos(app: Flask) -> None:
    app.cli.add_command(criar_admin_inicial)
