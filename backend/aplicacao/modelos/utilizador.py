"""Conta central e respectivas regras persistentes."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, DateTime, Index, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.base import MarcacaoTemporal, OPCOES_TABELA, TIPO_ID
from backend.aplicacao.modelos.enums import (
    EstadoUtilizador,
    PapelUtilizador,
    criar_enumeracao,
)

if TYPE_CHECKING:
    from backend.aplicacao.modelos.perfis import (
        PerfilEmpresa,
        PerfilEstudante,
        PerfilMentor,
    )
    from backend.aplicacao.modelos.sessao import SessaoUtilizador


class Utilizador(MarcacaoTemporal, base_dados.Model):
    __tablename__ = "utilizadores"
    __table_args__ = (
        UniqueConstraint("email_normalizado", name="uq_utilizadores_email"),
        CheckConstraint(
            "papel IN ('estudante', 'empresa', 'mentor', 'administrador')",
            name="ck_utilizadores_papel",
        ),
        CheckConstraint(
            "estado IN ('activo', 'suspenso', 'banido')",
            name="ck_utilizadores_estado",
        ),
        Index("ix_utilizadores_papel_estado", "papel", "estado"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    nome: Mapped[str] = mapped_column(String(160), nullable=False)
    email_normalizado: Mapped[str] = mapped_column(String(254), nullable=False)
    palavra_passe_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    papel: Mapped[PapelUtilizador] = mapped_column(
        criar_enumeracao(PapelUtilizador, "ck_utilizadores_papel"),
        nullable=False,
    )
    estado: Mapped[EstadoUtilizador] = mapped_column(
        criar_enumeracao(EstadoUtilizador, "ck_utilizadores_estado"),
        nullable=False,
        default=EstadoUtilizador.ACTIVO,
        server_default=EstadoUtilizador.ACTIVO.value,
    )
    exigir_troca_palavra_passe: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="0",
    )
    termos_aceites_em: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )

    perfil_estudante: Mapped[PerfilEstudante | None] = relationship(
        back_populates="utilizador",
        uselist=False,
    )
    perfil_empresa: Mapped[PerfilEmpresa | None] = relationship(
        back_populates="utilizador",
        uselist=False,
    )
    perfil_mentor: Mapped[PerfilMentor | None] = relationship(
        back_populates="utilizador",
        uselist=False,
    )
    sessoes: Mapped[list[SessaoUtilizador]] = relationship(
        back_populates="utilizador",
    )
