"""Verificações estruturais do primeiro esquema relacional."""

from sqlalchemy import inspect

from backend.aplicacao.extensoes import base_dados


TABELAS_ESPERADAS = {
    "candidaturas",
    "competencias",
    "estudantes_competencias",
    "limites_autenticacao",
    "mentores_competencias",
    "oportunidades",
    "pedidos_mentoria",
    "perfis_empresa",
    "perfis_estudante",
    "perfis_mentor",
    "projectos",
    "projectos_competencias",
    "registos_auditoria",
    "sessoes_utilizador",
    "utilizadores",
}


def test_metadados_contem_todas_as_tabelas(app):
    with app.app_context():
        assert TABELAS_ESPERADAS == set(base_dados.metadata.tables)


def test_esquema_pode_ser_criado_em_base_descartavel(app):
    with app.app_context():
        base_dados.create_all()
        inspector = inspect(base_dados.engine)

        assert TABELAS_ESPERADAS == set(inspector.get_table_names())
        colunas_utilizador = {
            coluna["name"]: coluna for coluna in inspector.get_columns("utilizadores")
        }
        assert "palavra_passe" not in colunas_utilizador
        assert colunas_utilizador["palavra_passe_hash"]["nullable"] is False


def test_restricoes_unicas_criticas_estao_presentes(app):
    with app.app_context():
        base_dados.create_all()
        inspector = inspect(base_dados.engine)

        unicas_utilizadores = inspector.get_unique_constraints("utilizadores")
        unicas_candidaturas = inspector.get_unique_constraints("candidaturas")
        assert any(
            restricao["column_names"] == ["email_normalizado"]
            for restricao in unicas_utilizadores
        )
        assert any(
            set(restricao["column_names"])
            == {"oportunidade_id", "estudante_id"}
            for restricao in unicas_candidaturas
        )
