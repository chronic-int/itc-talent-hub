"""Validação da separação e segurança da configuração."""

import base64
import ssl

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


def test_producao_exige_hosts_confiaveis(monkeypatch, tmp_path):
    certificado = tmp_path / "ca.pem"
    certificado.write_text("certificado-de-teste", encoding="utf-8")
    monkeypatch.setenv("DB_CA_CERT_PATH", str(certificado))
    monkeypatch.delenv("TRUSTED_HOSTS", raising=False)
    monkeypatch.delenv("VERCEL", raising=False)

    with pytest.raises(ErroConfiguracao, match="TRUSTED_HOSTS"):
        criar_configuracao(
            {
                "APP_ENV": "production",
                "SECRET_KEY": "segredo-de-producao-com-mais-de-trinta-e-dois-caracteres",
                "FRONTEND_ORIGIN": "https://talento.exemplo.test",
                "SQLALCHEMY_DATABASE_URI": "mysql+pymysql://u:p@localhost/base",
            }
        )


@pytest.mark.parametrize(
    "origem",
    (
        "https://talento.exemplo.test/caminho",
        "https://utilizador@talento.exemplo.test",
        "https://talento.exemplo.test:porto",
        "https://talento.exemplo.test?origem=falsa",
    ),
)
def test_origem_frontend_recusa_valores_que_nao_sao_origens(origem):
    with pytest.raises(ErroConfiguracao, match="FRONTEND_ORIGIN"):
        criar_configuracao(
            {
                "APP_ENV": "testing",
                "TESTING": True,
                "SECRET_KEY": "teste",
                "FRONTEND_ORIGIN": origem,
                "SQLALCHEMY_DATABASE_URI": "sqlite+pysqlite:///:memory:",
                "SQLALCHEMY_ENGINE_OPTIONS": {},
            }
        )


def test_certificado_base64_cria_contexto_tls_verificado(monkeypatch):
    certificado = "-----BEGIN CERTIFICATE-----\nTESTE\n-----END CERTIFICATE-----\n"
    contexto = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    contexto.check_hostname = True
    contexto.verify_mode = ssl.CERT_REQUIRED
    recebido = {}

    def criar_contexto_falso(*, cadata):
        recebido["certificado"] = cadata
        return contexto

    monkeypatch.setattr(ssl, "create_default_context", criar_contexto_falso)
    monkeypatch.setenv(
        "DB_CA_CERT_BASE64",
        base64.b64encode(certificado.encode("ascii")).decode("ascii"),
    )
    monkeypatch.delenv("DB_CA_CERT_PATH", raising=False)

    configuracao = criar_configuracao(
        {
            "APP_ENV": "testing",
            "TESTING": True,
            "SECRET_KEY": "teste",
            "SQLALCHEMY_DATABASE_URI": "mysql+pymysql://u:p@localhost/base",
        }
    )

    assert recebido["certificado"] == certificado
    assert configuracao["SQLALCHEMY_ENGINE_OPTIONS"]["connect_args"]["ssl"] is contexto
    assert contexto.check_hostname is True
    assert contexto.verify_mode == ssl.CERT_REQUIRED


def test_certificados_tls_sao_mutuamente_exclusivos(monkeypatch, tmp_path):
    certificado = tmp_path / "ca.pem"
    certificado.write_text("certificado-de-teste", encoding="utf-8")
    monkeypatch.setenv("DB_CA_CERT_PATH", str(certificado))
    monkeypatch.setenv("DB_CA_CERT_BASE64", "dGVzdGU=")

    with pytest.raises(ErroConfiguracao, match="apenas DB_CA_CERT_PATH"):
        criar_configuracao(
            {
                "APP_ENV": "testing",
                "TESTING": True,
                "SECRET_KEY": "teste",
                "SQLALCHEMY_DATABASE_URI": "mysql+pymysql://u:p@localhost/base",
            }
        )


def test_configuracao_calculada_nao_pode_ser_enfraquecida_por_sobrescrita():
    configuracao = criar_configuracao(
        {
            "APP_ENV": "testing",
            "TESTING": True,
            "SECRET_KEY": "teste",
            "SESSION_COOKIE_SECURE": True,
            "ORIGENS_FRONTEND": ("https://origem-injectada.test",),
            "USAR_PROXY_CONFIAVEL": "false",
            "SQLALCHEMY_DATABASE_URI": "sqlite+pysqlite:///:memory:",
            "SQLALCHEMY_ENGINE_OPTIONS": {},
        }
    )

    assert configuracao["SESSION_COOKIE_SECURE"] is False
    assert configuracao["ORIGENS_FRONTEND"] == ("http://127.0.0.1:8765",)
    assert configuracao["USAR_PROXY_CONFIAVEL"] is False


def test_proxy_confiavel_recusa_valor_ambiguo():
    with pytest.raises(ErroConfiguracao, match="USAR_PROXY_CONFIAVEL"):
        criar_configuracao(
            {
                "APP_ENV": "testing",
                "TESTING": True,
                "SECRET_KEY": "teste",
                "USAR_PROXY_CONFIAVEL": "talvez",
                "SQLALCHEMY_DATABASE_URI": "sqlite+pysqlite:///:memory:",
                "SQLALCHEMY_ENGINE_OPTIONS": {},
            }
        )


def test_vercel_acrescenta_apenas_origem_e_host_exactos_da_deployment(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("VERCEL_URL", "itc-preview-abc.vercel.app")
    monkeypatch.setenv(
        "VERCEL_PROJECT_PRODUCTION_URL",
        "itc-talent-hub.vercel.app",
    )

    configuracao = criar_configuracao(
        {
            "APP_ENV": "testing",
            "TESTING": True,
            "SECRET_KEY": "teste",
            "FRONTEND_ORIGIN": "https://preview-equipa.exemplo.test",
            "SQLALCHEMY_DATABASE_URI": "sqlite+pysqlite:///:memory:",
            "SQLALCHEMY_ENGINE_OPTIONS": {},
        }
    )

    assert configuracao["ORIGENS_FRONTEND"] == (
        "https://preview-equipa.exemplo.test",
        "https://itc-preview-abc.vercel.app",
        "https://itc-talent-hub.vercel.app",
    )
    assert configuracao["TRUSTED_HOSTS"] == (
        "itc-preview-abc.vercel.app",
        "itc-talent-hub.vercel.app",
    )
    assert configuracao["USAR_PROXY_CONFIAVEL"] is True
