"""Importação central dos modelos visíveis ao SQLAlchemy e ao Alembic."""

from backend.aplicacao.modelos.auditoria import RegistoAuditoria
from backend.aplicacao.modelos.competencia import (
    Competencia,
    estudantes_competencias,
    mentores_competencias,
    projectos_competencias,
)
from backend.aplicacao.modelos.conteudo import (
    Candidatura,
    Oportunidade,
    PedidoMentoria,
    Projecto,
)
from backend.aplicacao.modelos.limite_autenticacao import LimiteAutenticacao
from backend.aplicacao.modelos.perfis import PerfilEmpresa, PerfilEstudante, PerfilMentor
from backend.aplicacao.modelos.sessao import SessaoUtilizador
from backend.aplicacao.modelos.utilizador import Utilizador

__all__ = [
    "Candidatura",
    "Competencia",
    "LimiteAutenticacao",
    "Oportunidade",
    "PedidoMentoria",
    "PerfilEmpresa",
    "PerfilEstudante",
    "PerfilMentor",
    "Projecto",
    "RegistoAuditoria",
    "SessaoUtilizador",
    "Utilizador",
    "estudantes_competencias",
    "mentores_competencias",
    "projectos_competencias",
]
