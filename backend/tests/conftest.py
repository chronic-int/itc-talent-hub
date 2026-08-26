"""Instâncias isoladas para os testes do back-end."""

import pytest

from backend.aplicacao import create_app


@pytest.fixture()
def app():
    return create_app(
        {
            "APP_ENV": "testing",
            "TESTING": True,
            "SECRET_KEY": "segredo-exclusivamente-para-testes",
            "SQLALCHEMY_DATABASE_URI": "sqlite+pysqlite:///:memory:",
            "SQLALCHEMY_ENGINE_OPTIONS": {},
        }
    )


@pytest.fixture()
def cliente(app):
    return app.test_client()
