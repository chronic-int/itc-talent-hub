"""Protecções HTTP comuns a todas as respostas da API."""

from uuid import uuid4

from http import HTTPStatus

from flask import Flask, Response, g, request

from backend.aplicacao.erros import resposta_erro


METODOS_COM_ALTERACAO = {"POST", "PUT", "PATCH", "DELETE"}


def registar_proteccoes_basicas(app: Flask) -> None:
    """Adiciona correlação e cabeçalhos seguros sem depender do cliente."""

    @app.before_request
    def proteger_pedido():
        g.id_pedido = uuid4().hex

        if not request.path.startswith("/api/v1/"):
            return None

        origem = request.headers.get("Origin")
        origens_permitidas = app.config["ORIGENS_FRONTEND"]
        if origem and origem.rstrip("/") not in origens_permitidas:
            return resposta_erro(
                "ORIGEM_NAO_PERMITIDA",
                "A origem do pedido não está autorizada.",
                HTTPStatus.FORBIDDEN,
            )

        if (
            request.method in METODOS_COM_ALTERACAO
            and request.headers.get("Sec-Fetch-Site") == "cross-site"
        ):
            return resposta_erro(
                "ORIGEM_NAO_PERMITIDA",
                "A origem do pedido não está autorizada.",
                HTTPStatus.FORBIDDEN,
            )

        if (
            request.content_length
            and request.content_length > app.config["MAX_CONTENT_LENGTH"]
        ):
            return resposta_erro(
                "PEDIDO_DEMASIADO_GRANDE",
                "O pedido excede o tamanho permitido.",
                HTTPStatus.REQUEST_ENTITY_TOO_LARGE,
            )

        if (
            request.endpoint
            and request.method in METODOS_COM_ALTERACAO
            and request.content_length
            and not request.is_json
        ):
            return resposta_erro(
                "TIPO_CONTEUDO_NAO_SUPORTADO",
                "O pedido deve usar application/json.",
                HTTPStatus.UNSUPPORTED_MEDIA_TYPE,
            )

        if request.method == "OPTIONS" and origem:
            return Response(status=HTTPStatus.NO_CONTENT)
        return None

    @app.after_request
    def proteger_resposta(resposta: Response) -> Response:
        resposta.headers["X-Request-ID"] = g.get("id_pedido", uuid4().hex)
        resposta.headers["X-Content-Type-Options"] = "nosniff"
        resposta.headers["X-Frame-Options"] = "DENY"
        resposta.headers["X-Permitted-Cross-Domain-Policies"] = "none"
        resposta.headers["Referrer-Policy"] = "no-referrer"
        resposta.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        resposta.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        resposta.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        resposta.headers["Cross-Origin-Resource-Policy"] = "same-origin"
        resposta.headers["Cache-Control"] = "no-store"

        origem = request.headers.get("Origin", "").rstrip("/")
        if origem and origem in app.config["ORIGENS_FRONTEND"]:
            resposta.headers["Access-Control-Allow-Origin"] = origem
            resposta.headers["Access-Control-Allow-Credentials"] = "true"
            resposta.headers["Access-Control-Allow-Methods"] = ", ".join(
                app.config["METODOS_CORS_PERMITIDOS"]
            )
            resposta.headers["Access-Control-Allow-Headers"] = ", ".join(
                app.config["CABECALHOS_CORS_PERMITIDOS"]
            )
            resposta.headers.add("Vary", "Origin")
        if app.config["APP_ENV"] == "production":
            resposta.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return resposta
