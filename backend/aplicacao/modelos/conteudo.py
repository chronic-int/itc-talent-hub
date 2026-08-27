"""Projectos, oportunidades, candidaturas e mentoria."""

from __future__ import annotations

from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.aplicacao.extensoes import base_dados
from backend.aplicacao.modelos.base import MarcacaoTemporal, OPCOES_TABELA, TIPO_ID
from backend.aplicacao.modelos.competencia import projectos_competencias
from backend.aplicacao.modelos.enums import (
    EstadoCandidatura,
    EstadoOportunidade,
    EstadoPedidoMentoria,
    EstadoProjecto,
    TipoOportunidade,
    criar_enumeracao,
)

if TYPE_CHECKING:
    from backend.aplicacao.modelos.competencia import Competencia
    from backend.aplicacao.modelos.perfis import PerfilEmpresa, PerfilEstudante, PerfilMentor


class Projecto(MarcacaoTemporal, base_dados.Model):
    __tablename__ = "projectos"
    __table_args__ = (
        CheckConstraint(
            "estado IN ('rascunho', 'publicado', 'arquivado')",
            name="ck_projectos_estado",
        ),
        Index("ix_projectos_estado_criado", "estado", "criado_em"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    estudante_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("perfis_estudante.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    titulo: Mapped[str] = mapped_column(String(160), nullable=False)
    descricao: Mapped[str] = mapped_column(Text, nullable=False)
    repositorio_url: Mapped[str | None] = mapped_column(String(500))
    demonstracao_url: Mapped[str | None] = mapped_column(String(500))
    imagem: Mapped[str | None] = mapped_column(String(500))
    estado: Mapped[EstadoProjecto] = mapped_column(
        criar_enumeracao(EstadoProjecto, "ck_projectos_estado"),
        nullable=False,
        default=EstadoProjecto.RASCUNHO,
        server_default=EstadoProjecto.RASCUNHO.value,
    )
    eliminado_em: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    estudante: Mapped[PerfilEstudante] = relationship(back_populates="projectos")
    competencias: Mapped[list[Competencia]] = relationship(
        secondary=projectos_competencias,
    )


class Oportunidade(MarcacaoTemporal, base_dados.Model):
    __tablename__ = "oportunidades"
    __table_args__ = (
        CheckConstraint(
            "tipo IN ('estagio', 'primeiro_emprego', 'projecto', 'programa')",
            name="ck_oportunidades_tipo",
        ),
        CheckConstraint(
            "estado IN ('rascunho', 'publicada', 'encerrada', 'arquivada')",
            name="ck_oportunidades_estado",
        ),
        Index("ix_oportunidades_estado_prazo", "estado", "prazo"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    empresa_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("perfis_empresa.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    titulo: Mapped[str] = mapped_column(String(160), nullable=False)
    descricao: Mapped[str] = mapped_column(Text, nullable=False)
    tipo: Mapped[TipoOportunidade] = mapped_column(
        criar_enumeracao(TipoOportunidade, "ck_oportunidades_tipo"),
        nullable=False,
    )
    requisitos: Mapped[str | None] = mapped_column(Text)
    prazo: Mapped[date | None] = mapped_column(Date)
    estado: Mapped[EstadoOportunidade] = mapped_column(
        criar_enumeracao(EstadoOportunidade, "ck_oportunidades_estado"),
        nullable=False,
        default=EstadoOportunidade.RASCUNHO,
        server_default=EstadoOportunidade.RASCUNHO.value,
    )
    eliminado_em: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    empresa: Mapped[PerfilEmpresa] = relationship(back_populates="oportunidades")
    candidaturas: Mapped[list[Candidatura]] = relationship(
        back_populates="oportunidade"
    )


class Candidatura(MarcacaoTemporal, base_dados.Model):
    __tablename__ = "candidaturas"
    __table_args__ = (
        UniqueConstraint(
            "oportunidade_id",
            "estudante_id",
            name="uq_candidaturas_oportunidade_estudante",
        ),
        CheckConstraint(
            "estado IN ('submetida', 'em_analise', 'aceite', 'recusada', 'retirada')",
            name="ck_candidaturas_estado",
        ),
        Index("ix_candidaturas_estudante_estado", "estudante_id", "estado"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    oportunidade_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("oportunidades.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    estudante_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("perfis_estudante.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    mensagem: Mapped[str | None] = mapped_column(Text)
    estado: Mapped[EstadoCandidatura] = mapped_column(
        criar_enumeracao(EstadoCandidatura, "ck_candidaturas_estado"),
        nullable=False,
        default=EstadoCandidatura.SUBMETIDA,
        server_default=EstadoCandidatura.SUBMETIDA.value,
    )

    oportunidade: Mapped[Oportunidade] = relationship(back_populates="candidaturas")
    estudante: Mapped[PerfilEstudante] = relationship()


class PedidoMentoria(MarcacaoTemporal, base_dados.Model):
    __tablename__ = "pedidos_mentoria"
    __table_args__ = (
        UniqueConstraint(
            "mentor_id",
            "estudante_id",
            "objectivo_normalizado",
            name="uq_pedidos_mentoria_relacao_objectivo",
        ),
        CheckConstraint(
            "estado IN ('pendente', 'aceite', 'recusado', 'cancelado', 'concluido')",
            name="ck_pedidos_mentoria_estado",
        ),
        Index("ix_pedidos_mentoria_mentor_estado", "mentor_id", "estado"),
        Index("ix_pedidos_mentoria_estudante_estado", "estudante_id", "estado"),
        OPCOES_TABELA,
    )

    id: Mapped[int] = mapped_column(TIPO_ID, primary_key=True, autoincrement=True)
    mentor_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("perfis_mentor.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    estudante_id: Mapped[int] = mapped_column(
        TIPO_ID,
        ForeignKey("perfis_estudante.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    objectivo: Mapped[str] = mapped_column(Text, nullable=False)
    objectivo_normalizado: Mapped[str] = mapped_column(String(320), nullable=False)
    estado: Mapped[EstadoPedidoMentoria] = mapped_column(
        criar_enumeracao(EstadoPedidoMentoria, "ck_pedidos_mentoria_estado"),
        nullable=False,
        default=EstadoPedidoMentoria.PENDENTE,
        server_default=EstadoPedidoMentoria.PENDENTE.value,
    )

    mentor: Mapped[PerfilMentor] = relationship()
    estudante: Mapped[PerfilEstudante] = relationship()
