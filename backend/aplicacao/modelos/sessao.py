"""Sessões opacas persistidas no servidor."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Index, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.base import OPCOES_TABELA, TIPO_ID, agora_utc

if TYPE_CHECKING:
    from backend.aplicacao.modelos.utilizador import Utilizador


class SessaoUtilizador(base_dados.Model):
    __tablename__ = "sessoes_utilizador"
    __table_args__ = (
        UniqueConstraint("identificador_hash", name="uq_sessoes_identificador_hash"),
        Index("ix_sessoes_utilizador_expira", "utilizador_id", "expira_em"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    utilizador_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("utilizadores.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    identificador_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    csrf_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=agora_utc,
        server_default=func.now(),
    )
    expira_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ultimo_uso_em: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    revogado_em: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    agente_utilizador: Mapped[str | None] = mapped_column(String(300))
    endereco_ip_hash: Mapped[str | None] = mapped_column(String(64))

    utilizador: Mapped[Utilizador] = relationship(back_populates="sessoes")
