"""Protecções HTTP comuns a todas as respostas da API."""

from uuid import uuid4

from flask import Flask, Response, g


def registar_proteccoes_basicas(app: Flask) -> None:
    """Adiciona correlação e cabeçalhos seguros sem depender do cliente."""

    @app.before_request
    def criar_id_pedido() -> None:
        g.id_pedido = uuid4().hex

    @app.after_request
    def proteger_resposta(resposta: Response) -> Response:
        resposta.headers["X-Request-ID"] = g.get("id_pedido", uuid4().hex)
        resposta.headers["X-Content-Type-Options"] = "nosniff"
        resposta.headers["X-Frame-Options"] = "DENY"
        resposta.headers["Referrer-Policy"] = "no-referrer"
        resposta.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        resposta.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        resposta.headers["Cache-Control"] = "no-store"
        if app.config["APP_ENV"] == "production":
            resposta.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return resposta
