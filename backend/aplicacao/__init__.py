"""Fábrica da aplicação Flask."""

from flask import Flask
from werkzeug.middleware.proxy_fix import ProxyFix

from backend.aplicacao.auth.rotas import blueprint_auth
from backend.aplicacao.configuracao import criar_configuracao
from backend.aplicacao.erros import registar_tratadores_de_erros
from backend.aplicacao.extensoes import base_dados, migracoes
from backend.aplicacao import modelos
from backend.aplicacao.comandos import registar_comandos
from backend.aplicacao.saude.rotas import blueprint_saude
from backend.aplicacao.seguranca import registar_proteccoes_basicas


def create_app(configuracao_teste: dict | None = None) -> Flask:
    """Cria uma instância isolada da aplicação para cada ambiente."""

    app = Flask(__name__)
    app.config.from_mapping(criar_configuracao(configuracao_teste))
    app.json.ensure_ascii = False
    app.json.sort_keys = False

    if app.config["USAR_PROXY_CONFIAVEL"]:
        app.wsgi_app = ProxyFix(
            app.wsgi_app,
            x_for=1,
            x_proto=1,
            x_host=1,
        )

    base_dados.init_app(app)
    migracoes.init_app(app, base_dados, compare_type=True)

    app.register_blueprint(blueprint_saude, url_prefix="/api/v1")
    app.register_blueprint(blueprint_auth, url_prefix="/api/v1/auth")
    registar_tratadores_de_erros(app)
    registar_proteccoes_basicas(app)
    registar_comandos(app)

    return app
