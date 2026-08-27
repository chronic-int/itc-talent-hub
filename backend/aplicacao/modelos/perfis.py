"""Perfis especializados associados a uma conta."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Index, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.base import MarcacaoTemporal, OPCOES_TABELA, TIPO_ID

if TYPE_CHECKING:
    from backend.aplicacao.modelos.conteudo import Oportunidade, Projecto
    from backend.aplicacao.modelos.utilizador import Utilizador


class PerfilEstudante(MarcacaoTemporal, base_dados.Model):
    __tablename__ = "perfis_estudante"
    __table_args__ = (
        UniqueConstraint("utilizador_id", name="uq_perfis_estudante_utilizador"),
        CheckConstraint("ano >= 1 AND ano <= 10", name="ck_perfis_estudante_ano"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    utilizador_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("utilizadores.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    curso: Mapped[str] = mapped_column(String(160), nullable=False)
    ano: Mapped[int] = mapped_column(nullable=False)
    biografia: Mapped[str | None] = mapped_column(Text)
    contacto_profissional: Mapped[str | None] = mapped_column(String(160))
    contacto_publico: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="0",
    )
    github_url: Mapped[str | None] = mapped_column(String(500))
    portfolio_url: Mapped[str | None] = mapped_column(String(500))
    imagem_perfil: Mapped[str | None] = mapped_column(String(500))

    utilizador: Mapped[Utilizador] = relationship(back_populates="perfil_estudante")
    projectos: Mapped[list[Projecto]] = relationship(back_populates="estudante")


class PerfilEmpresa(MarcacaoTemporal, base_dados.Model):
    __tablename__ = "perfis_empresa"
    __table_args__ = (
        UniqueConstraint("utilizador_id", name="uq_perfis_empresa_utilizador"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    utilizador_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("utilizadores.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    nome_empresa: Mapped[str] = mapped_column(String(160), nullable=False)
    descricao: Mapped[str | None] = mapped_column(Text)
    contacto_profissional: Mapped[str | None] = mapped_column(String(160))
    contacto_publico: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="0",
    )
    website_url: Mapped[str | None] = mapped_column(String(500))

    utilizador: Mapped[Utilizador] = relationship(back_populates="perfil_empresa")
    oportunidades: Mapped[list[Oportunidade]] = relationship(back_populates="empresa")


class PerfilMentor(MarcacaoTemporal, base_dados.Model):
    __tablename__ = "perfis_mentor"
    __table_args__ = (
        UniqueConstraint("utilizador_id", name="uq_perfis_mentor_utilizador"),
        Index("ix_perfis_mentor_area", "area"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    utilizador_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("utilizadores.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    area: Mapped[str] = mapped_column(String(160), nullable=False)
    experiencia: Mapped[str | None] = mapped_column(Text)
    biografia: Mapped[str | None] = mapped_column(Text)
    disponibilidade: Mapped[str | None] = mapped_column(String(160))
    contacto_profissional: Mapped[str | None] = mapped_column(String(160))
    contacto_publico: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default="0",
    )

    utilizador: Mapped[Utilizador] = relationship(back_populates="perfil_mentor")
