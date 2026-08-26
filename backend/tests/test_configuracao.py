"""Validação da separação e segurança da configuração."""

import pytest
from sqlalchemy.engine import make_url

from backend.aplicacao.configuracao import ErroConfiguracao, criar_configuracao


def test_configuracao_de_testes_nao_exige_mysql(monkeypatch):
    for nome in ("DB_HOST", "DB_NAME", "DB_USER", "DB_PASSWORD", "DATABASE_URL"):
        monkeypatch.delenv(nome, raising=False)

    configuracao = criar_configuracao(
        {
            "APP_ENV": "testing",
            "TESTING": True,
            "SECRET_KEY": "teste",
            "SQLALCHEMY_DATABASE_URI": "sqlite+pysqlite:///:memory:",
            "SQLALCHEMY_ENGINE_OPTIONS": {},
        }
    )

    assert configuracao["TESTING"] is True
    assert configuracao["SESSION_COOKIE_SECURE"] is False


def test_configuracao_mysql_incompleta_identifica_variaveis_correctas(monkeypatch):
    for nome in ("DB_HOST", "DB_NAME", "DB_USER", "DB_PASSWORD", "DATABASE_URL"):
        monkeypatch.delenv(nome, raising=False)

    with pytest.raises(ErroConfiguracao) as erro:
        criar_configuracao(
            {
                "APP_ENV": "development",
                "SECRET_KEY": "segredo-local-com-mais-de-trinta-e-dois-caracteres",
            }
        )

    mensagem = str(erro.value)
    assert "DB_HOST" in mensagem
    assert "DB_NAME" in mensagem
    assert "DB_USER" in mensagem
    assert "DB_PASSWORD" in mensagem
    assert "DB_DATABASE" not in mensagem
    assert "DB_USERNAME" not in mensagem


def test_producao_exige_segredo(monkeypatch):
    monkeypatch.delenv("SECRET_KEY", raising=False)

    with pytest.raises(ErroConfiguracao, match="SECRET_KEY"):
        criar_configuracao(
            {
                "APP_ENV": "production",
                "SQLALCHEMY_DATABASE_URI": "mysql+pymysql://u:p@localhost/base",
            }
        )


def test_desenvolvimento_recusa_segredo_de_exemplo(monkeypatch):
    with pytest.raises(ErroConfiguracao, match="valor de exemplo"):
        criar_configuracao(
            {
                "APP_ENV": "development",
                "SECRET_KEY": "generate-a-random-secret-with-at-least-32-characters",
                "SQLALCHEMY_DATABASE_URI": "sqlite+pysqlite:///:memory:",
                "SQLALCHEMY_ENGINE_OPTIONS": {},
            }
        )


def test_producao_exige_origem_https_e_certificado(monkeypatch, tmp_path):
    certificado = tmp_path / "ca.pem"
    certificado.write_text("certificado-de-teste", encoding="utf-8")
    monkeypatch.setenv("DB_CA_CERT_PATH", str(certificado))

    with pytest.raises(ErroConfiguracao, match="FRONTEND_ORIGIN"):
        criar_configuracao(
            {
                "APP_ENV": "production",
                "SECRET_KEY": "segredo-de-producao-com-mais-de-trinta-e-dois-caracteres",
                "FRONTEND_ORIGIN": "http://exemplo.test",
                "SQLALCHEMY_DATABASE_URI": "mysql+pymysql://u:p@localhost/base",
            }
        )


def test_url_mysql_preserva_caracteres_especiais_da_palavra_passe(monkeypatch):
    monkeypatch.setenv("DB_HOST", "127.0.0.1")
    monkeypatch.setenv("DB_PORT", "3306")
    monkeypatch.setenv("DB_NAME", "itc_talent_hub")
    monkeypatch.setenv("DB_USER", "aplicacao")
    monkeypatch.setenv("DB_PASSWORD", "a@b:c/segredo")

    configuracao = criar_configuracao(
        {
            "APP_ENV": "testing",
            "TESTING": True,
            "SECRET_KEY": "teste",
        }
    )
    url = make_url(configuracao["SQLALCHEMY_DATABASE_URI"])

    assert url.password == "a@b:c/segredo"
    assert "a@b:c/segredo" not in repr(url)
