"""Avanço e recuo da primeira migração numa base descartável."""

from pathlib import Path

from flask_migrate import downgrade, upgrade
from sqlalchemy import inspect

from backend.aplicacao import create_app
from backend.aplicacao.extensoes import base_dados
from backend.tests.test_modelos import TABELAS_ESPERADAS


DIRECTORIO_MIGRACOES = Path(__file__).resolve().parents[2] / "migrations"


def test_migracao_inicial_avanca_e_recua(tmp_path):
    caminho_base = (tmp_path / "migracao.sqlite").as_posix()
    app = create_app(
        {
            "APP_ENV": "testing",
            "TESTING": True,
            "SECRET_KEY": "segredo-exclusivamente-para-testar-migracao",
            "SQLALCHEMY_DATABASE_URI": f"sqlite+pysqlite:///{caminho_base}",
            "SQLALCHEMY_ENGINE_OPTIONS": {},
        }
    )

    with app.app_context():
        upgrade(directory=str(DIRECTORIO_MIGRACOES))
        assert TABELAS_ESPERADAS <= set(inspect(base_dados.engine).get_table_names())

        downgrade(directory=str(DIRECTORIO_MIGRACOES), revision="base")
        tabelas_restantes = set(inspect(base_dados.engine).get_table_names())
        assert TABELAS_ESPERADAS.isdisjoint(tabelas_restantes)
