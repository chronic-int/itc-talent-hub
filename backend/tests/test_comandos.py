"""Criação segura e não repetível do administrador inicial."""

import re

from werkzeug.security import check_password_hash

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.enums import PapelUtilizador
from backend.aplicacao.modelos.utilizador import Utilizador


def test_criar_admin_guarda_apenas_hash_e_ficheiro_local(app, tmp_path):
    caminho = tmp_path / "admin.txt"
    with app.app_context():
        base_dados.create_all()

    resultado = app.test_cli_runner().invoke(
        args=["criar-admin-inicial", "--ficheiro", str(caminho)]
    )

    assert resultado.exit_code == 0
    assert caminho.is_file()
    conteudo = caminho.read_text(encoding="utf-8")
    palavra_passe = re.search(r"Palavra-passe temporária: (.+)", conteudo).group(1)
    assert palavra_passe not in resultado.output

    with app.app_context():
        administrador = base_dados.session.scalar(base_dados.select(Utilizador))
        assert administrador is not None
        assert administrador.papel is PapelUtilizador.ADMINISTRADOR
        assert administrador.exigir_troca_palavra_passe is True
        assert administrador.palavra_passe_hash != palavra_passe
        assert check_password_hash(administrador.palavra_passe_hash, palavra_passe)


def test_criar_admin_recusa_sobrescrever_credenciais(app, tmp_path):
    caminho = tmp_path / "admin.txt"
    caminho.write_text("preservar", encoding="utf-8")
    with app.app_context():
        base_dados.create_all()

    resultado = app.test_cli_runner().invoke(
        args=["criar-admin-inicial", "--ficheiro", str(caminho)]
    )

    assert resultado.exit_code != 0
    assert caminho.read_text(encoding="utf-8") == "preservar"
    with app.app_context():
        assert base_dados.session.scalar(base_dados.select(Utilizador)) is None
