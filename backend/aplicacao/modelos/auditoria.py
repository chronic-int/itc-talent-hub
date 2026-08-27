"""Registo imutável de eventos administrativos e de segurança."""

from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.base import OPCOES_TABELA, TIPO_ID
from backend.aplicacao.modelos.enums import ResultadoAuditoria, criar_enumeracao


class RegistoAuditoria(base_dados.Model):
    __tablename__ = "registos_auditoria"
    __table_args__ = (
        CheckConstraint(
            "resultado IN ('sucesso', 'falha')",
            name="ck_registos_auditoria_resultado",
        ),
        Index("ix_registos_auditoria_criado", "criado_em"),
        Index("ix_registos_auditoria_entidade", "entidade", "entidade_id"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    utilizador_id: Mapped[int | None] = mapped_column(
        TIPO_ID,
        ForeignKey("utilizadores.id", ondelete="RESTRICT"),
        index=True,
    )
    accao: Mapped[str] = mapped_column(String(100), nullable=False)
    entidade: Mapped[str] = mapped_column(String(80), nullable=False)
    entidade_id: Mapped[int | None] = mapped_column(TIPO_ID)
    resultado: Mapped[ResultadoAuditoria] = mapped_column(
        criar_enumeracao(ResultadoAuditoria, "ck_registos_auditoria_resultado"),
        nullable=False,
    )
    detalhes: Mapped[str | None] = mapped_column(Text)
    endereco_ip_hash: Mapped[str | None] = mapped_column(String(64))
    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
