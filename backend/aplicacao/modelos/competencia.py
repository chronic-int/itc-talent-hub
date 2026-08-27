"""Catálogo normalizado de competências e associações."""

from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Index, String, Table, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.base import OPCOES_TABELA, TIPO_ID


class Competencia(base_dados.Model):
    __tablename__ = "competencias"
    __table_args__ = (
        UniqueConstraint("nome_normalizado", name="uq_competencias_nome_normalizado"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    nome: Mapped[str] = mapped_column(String(100), nullable=False)
    nome_normalizado: Mapped[str] = mapped_column(String(100), nullable=False)
    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )


estudantes_competencias = Table(
    "estudantes_competencias",
    base_dados.metadata,
    Column(
        "estudante_id",
        TIPO_ID,
        ForeignKey("perfis_estudante.id", ondelete="RESTRICT"),
        primary_key=True,
    ),
    Column(
        "competencia_id",
        TIPO_ID,
        ForeignKey("competencias.id", ondelete="RESTRICT"),
        primary_key=True,
    ),
    Column(
        "criado_em",
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    ),
    Index("ix_estudantes_competencias_competencia", "competencia_id"),
    **OPCOES_TABELA,
)


mentores_competencias = Table(
    "mentores_competencias",
    base_dados.metadata,
    Column(
        "mentor_id",
        TIPO_ID,
        ForeignKey("perfis_mentor.id", ondelete="RESTRICT"),
        primary_key=True,
    ),
    Column(
        "competencia_id",
        TIPO_ID,
        ForeignKey("competencias.id", ondelete="RESTRICT"),
        primary_key=True,
    ),
    Column(
        "criado_em",
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    ),
    Index("ix_mentores_competencias_competencia", "competencia_id"),
    **OPCOES_TABELA,
)


projectos_competencias = Table(
    "projectos_competencias",
    base_dados.metadata,
    Column(
        "projecto_id",
        TIPO_ID,
        ForeignKey("projectos.id", ondelete="RESTRICT"),
        primary_key=True,
    ),
    Column(
        "competencia_id",
        TIPO_ID,
        ForeignKey("competencias.id", ondelete="RESTRICT"),
        primary_key=True,
    ),
    Column(
        "criado_em",
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    ),
    Index("ix_projectos_competencias_competencia", "competencia_id"),
    **OPCOES_TABELA,
)
