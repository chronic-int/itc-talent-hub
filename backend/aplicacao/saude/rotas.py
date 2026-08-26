"""Rotas de vida e prontidão da aplicação."""

from http import HTTPStatus

from flask import Blueprint, current_app, jsonify
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from backend.aplicacao.erros import resposta_erro
from backend.aplicacao.extensoes import base_dados


blueprint_saude = Blueprint("saude", __name__)


@blueprint_saude.get("/saude")
def consultar_saude():
    """Confirma que o processo Flask está activo, sem consultar dependências."""

    return jsonify(
        {
            "dados": {
                "estado": "activo",
                "servico": "itc-talent-hub-api",
            },
            "meta": {},
        }
    )


@blueprint_saude.get("/pronto")
def consultar_prontidao():
    """Confirma que a base de dados aceita uma consulta mínima."""

    try:
        base_dados.session.execute(text("SELECT 1"))
    except SQLAlchemyError:
        base_dados.session.rollback()
        current_app.logger.warning("Dependência de base de dados indisponível.")
        return resposta_erro(
            "DEPENDENCIA_INDISPONIVEL",
            "O serviço ainda não está pronto.",
            HTTPStatus.SERVICE_UNAVAILABLE,
        )

    return jsonify(
        {
            "dados": {
                "estado": "pronto",
                "dependencias": {"base_dados": "disponivel"},
            },
            "meta": {},
        }
    )
