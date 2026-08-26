"""Respostas de erro públicas e normalizadas."""

from http import HTTPStatus

from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException


MENSAGENS_HTTP = {
    HTTPStatus.BAD_REQUEST: ("PEDIDO_INVALIDO", "O pedido não pôde ser processado."),
    HTTPStatus.NOT_FOUND: ("RECURSO_NAO_ENCONTRADO", "O recurso pedido não existe."),
    HTTPStatus.METHOD_NOT_ALLOWED: ("METODO_NAO_PERMITIDO", "O método não é permitido."),
    HTTPStatus.REQUEST_ENTITY_TOO_LARGE: (
        "PEDIDO_DEMASIADO_GRANDE",
        "O pedido excede o tamanho permitido.",
    ),
}


def resposta_erro(
    codigo: str,
    mensagem: str,
    estado_http: int,
    campos: dict | None = None,
):
    """Cria o envelope de erro definido pelo contrato da API."""

    return (
        jsonify(
            {
                "erro": {
                    "codigo": codigo,
                    "mensagem": mensagem,
                    "campos": campos or {},
                }
            }
        ),
        estado_http,
    )


def registar_tratadores_de_erros(app: Flask) -> None:
    """Impede a exposição de detalhes internos nas respostas."""

    @app.errorhandler(HTTPException)
    def tratar_erro_http(erro: HTTPException):
        estado = HTTPStatus(erro.code or HTTPStatus.INTERNAL_SERVER_ERROR)
        codigo, mensagem = MENSAGENS_HTTP.get(
            estado,
            ("PEDIDO_RECUSADO", "O pedido não pôde ser concluído."),
        )
        return resposta_erro(codigo, mensagem, estado)

    @app.errorhandler(Exception)
    def tratar_erro_inesperado(erro: Exception):
        app.logger.error(
            "Erro interno não tratado. Tipo: %s.",
            type(erro).__name__,
        )
        return resposta_erro(
            "ERRO_INTERNO",
            "Não foi possível concluir o pedido.",
            HTTPStatus.INTERNAL_SERVER_ERROR,
        )
