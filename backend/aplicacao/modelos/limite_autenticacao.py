"""Limite persistente de tentativas de autenticação sem dados reversíveis."""

from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.base import OPCOES_TABELA, agora_utc


class LimiteAutenticacao(base_dados.Model):
    __tablename__ = "limites_autenticacao"
    __table_args__ = (OPCOES_TABELA,)

    chave_hash: Mapped[str] = mapped_column(String(64), primary_key=True)
    tentativas: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default="0",
    )
    janela_inicio: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=agora_utc,
        server_default=func.now(),
    )
    bloqueado_ate: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    actualizado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=agora_utc,
        onupdate=agora_utc,
        server_default=func.now(),
    )
