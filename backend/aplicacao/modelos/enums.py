"""Valores de domínio persistidos pela primeira migração."""

from enum import StrEnum

from sqlalchemy import Enum as EnumBaseDados


class PapelUtilizador(StrEnum):
    ESTUDANTE = "estudante"
    EMPRESA = "empresa"
    MENTOR = "mentor"
    ADMINISTRADOR = "administrador"


class EstadoUtilizador(StrEnum):
    ACTIVO = "activo"
    SUSPENSO = "suspenso"
    BANIDO = "banido"


class EstadoProjecto(StrEnum):
    RASCUNHO = "rascunho"
    PUBLICADO = "publicado"
    ARQUIVADO = "arquivado"


class TipoOportunidade(StrEnum):
    ESTAGIO = "estagio"
    PRIMEIRO_EMPREGO = "primeiro_emprego"
    PROJECTO = "projecto"
    PROGRAMA = "programa"


class EstadoOportunidade(StrEnum):
    RASCUNHO = "rascunho"
    PUBLICADA = "publicada"
    ENCERRADA = "encerrada"
    ARQUIVADA = "arquivada"


class EstadoCandidatura(StrEnum):
    SUBMETIDA = "submetida"
    EM_ANALISE = "em_analise"
    ACEITE = "aceite"
    RECUSADA = "recusada"
    RETIRADA = "retirada"


class EstadoPedidoMentoria(StrEnum):
    PENDENTE = "pendente"
    ACEITE = "aceite"
    RECUSADO = "recusado"
    CANCELADO = "cancelado"
    CONCLUIDO = "concluido"


class ResultadoAuditoria(StrEnum):
    SUCESSO = "sucesso"
    FALHA = "falha"


def criar_enumeracao(tipo: type[StrEnum], nome: str) -> EnumBaseDados:
    """Cria uma enumeração textual portável e validada pela base de dados."""

    return EnumBaseDados(
        tipo,
        name=nome,
        values_callable=lambda valores: [valor.value for valor in valores],
        native_enum=False,
        create_constraint=False,
        validate_strings=True,
        length=max(len(valor.value) for valor in tipo),
    )
