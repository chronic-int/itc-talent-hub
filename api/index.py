"""Ponto de entrada WSGI da API para Vercel Functions."""

from backend.aplicacao import create_app


app = create_app()
