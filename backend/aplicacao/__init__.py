"""Fábrica da aplicação Flask."""

from flask import Flask

from backend.aplicacao.configuracao import criar_configuracao
from backend.aplicacao.erros import registar_tratadores_de_erros
from backend.aplicacao.extensoes import base_dados, migracoes
from backend.aplicacao.saude.rotas import blueprint_saude
from backend.aplicacao.seguranca import registar_proteccoes_basicas


def create_app(configuracao_teste: dict | None = None) -> Flask:
    """Cria uma instância isolada da aplicação para cada ambiente."""

    app = Flask(__name__)
    app.config.from_mapping(criar_configuracao(configuracao_teste))
    app.json.ensure_ascii = False

    base_dados.init_app(app)
    migracoes.init_app(app, base_dados, compare_type=True)

    app.register_blueprint(blueprint_saude, url_prefix="/api/v1")
    registar_tratadores_de_erros(app)
    registar_proteccoes_basicas(app)

    return app
