"""Rotas públicas e autenticadas do núcleo de sessão."""

from http import HTTPStatus

from flask import Blueprint, current_app, g, jsonify, make_response, request

from backend.aplicacao.auth.servico import (
    alterar_palavra_passe,
    autenticar_utilizador,
    definir_cookies_sessao,
    exigir_csrf,
    exigir_sessao,
    limpar_cookies_sessao,
    registar_utilizador,
    terminar_sessao,
)
from backend.aplicacao.auth.validadores import (
    ErroValidacao,
    exigir_objecto_json,
    normalizar_email,
    normalizar_nome,
    rejeitar_campos_inesperados,
    validar_palavra_passe,
    validar_papel,
)
from backend.aplicacao.erros import resposta_erro
from backend.aplicacao.modelos.utilizador import Utilizador


blueprint_auth = Blueprint("auth", __name__)


def _dados_utilizador(utilizador: Utilizador) -> dict:
    return {
        "id": utilizador.id,
        "nome": utilizador.nome,
        "email": utilizador.email_normalizado,
        "papel": utilizador.papel.value,
        "estado": utilizador.estado.value,
        "exigir_troca_palavra_passe": utilizador.exigir_troca_palavra_passe,
    }


def _resposta_com_sessao(utilizador: Utilizador, tokens, estado: int):
    resposta = make_response(
        jsonify({"dados": {"utilizador": _dados_utilizador(utilizador)}, "meta": {}}),
        estado,
    )
    definir_cookies_sessao(resposta, tokens)
    return resposta


@blueprint_auth.post("/registo")
def registar():
    try:
        conteudo = exigir_objecto_json(request.get_json(silent=True))
        rejeitar_campos_inesperados(
            conteudo,
            {"nome", "email", "palavra_passe", "papel", "termos_aceites"},
        )
        if conteudo.get("termos_aceites") is not True:
            raise ErroValidacao(
                {"termos_aceites": "É necessário aceitar os termos aplicáveis."}
            )
        nome = normalizar_nome(conteudo.get("nome"))
        email = normalizar_email(conteudo.get("email"))
        palavra_passe = validar_palavra_passe(
            conteudo.get("palavra_passe"),
            email,
        )
        papel = validar_papel(conteudo.get("papel"))
    except ErroValidacao as erro:
        return resposta_erro(
            "VALIDACAO_FALHOU",
            "Revise os campos indicados.",
            HTTPStatus.UNPROCESSABLE_ENTITY,
            erro.campos,
        )

    resultado = registar_utilizador(nome, email, palavra_passe, papel)
    if resultado.utilizador is None or resultado.tokens is None:
        return resposta_erro(
            "REGISTO_NAO_CONCLUIDO",
            "Não foi possível criar a conta com os dados indicados.",
            HTTPStatus.CONFLICT,
        )
    return _resposta_com_sessao(
        resultado.utilizador,
        resultado.tokens,
        HTTPStatus.CREATED,
    )


@blueprint_auth.post("/login")
def login():
    try:
        conteudo = exigir_objecto_json(request.get_json(silent=True))
        rejeitar_campos_inesperados(conteudo, {"email", "palavra_passe"})
        email = normalizar_email(conteudo.get("email"))
        palavra_passe = str(conteudo.get("palavra_passe") or "")
        if not palavra_passe or len(palavra_passe) > 128:
            raise ErroValidacao(
                {"credenciais": "Email ou palavra-passe incorrectos."}
            )
    except ErroValidacao:
        return resposta_erro(
            "CREDENCIAIS_INVALIDAS",
            "Email ou palavra-passe incorrectos.",
            HTTPStatus.UNAUTHORIZED,
        )

    resultado = autenticar_utilizador(email, palavra_passe)
    if resultado.bloqueado:
        segundos_bloqueio = current_app.config["BLOQUEIO_LOGIN_MINUTOS"] * 60
        return (
            *resposta_erro(
                "TENTATIVAS_EXCEDIDAS",
                "Aguarde antes de tentar novamente.",
                HTTPStatus.TOO_MANY_REQUESTS,
            ),
            {"Retry-After": str(segundos_bloqueio)},
        )
    if resultado.utilizador is None or resultado.tokens is None:
        return resposta_erro(
            "CREDENCIAIS_INVALIDAS",
            "Email ou palavra-passe incorrectos.",
            HTTPStatus.UNAUTHORIZED,
        )
    return _resposta_com_sessao(
        resultado.utilizador,
        resultado.tokens,
        HTTPStatus.OK,
    )


@blueprint_auth.get("/sessao")
@exigir_sessao
def consultar_sessao():
    return jsonify(
        {"dados": {"utilizador": _dados_utilizador(g.utilizador_actual)}, "meta": {}}
    )


@blueprint_auth.post("/logout")
@exigir_sessao
@exigir_csrf
def logout():
    terminar_sessao(g.sessao_utilizador)
    resposta = make_response("", HTTPStatus.NO_CONTENT)
    limpar_cookies_sessao(resposta)
    return resposta


@blueprint_auth.put("/palavra-passe")
@exigir_sessao
@exigir_csrf
def mudar_palavra_passe():
    try:
        conteudo = exigir_objecto_json(request.get_json(silent=True))
        rejeitar_campos_inesperados(
            conteudo,
            {"palavra_passe_actual", "nova_palavra_passe"},
        )
        palavra_passe_actual = str(conteudo.get("palavra_passe_actual") or "")
        nova_palavra_passe = validar_palavra_passe(
            conteudo.get("nova_palavra_passe"),
            g.utilizador_actual.email_normalizado,
        )
        if palavra_passe_actual == nova_palavra_passe:
            raise ErroValidacao(
                {"nova_palavra_passe": "A nova palavra-passe deve ser diferente."}
            )
    except ErroValidacao as erro:
        return resposta_erro(
            "VALIDACAO_FALHOU",
            "Revise os campos indicados.",
            HTTPStatus.UNPROCESSABLE_ENTITY,
            erro.campos,
        )

    tokens = alterar_palavra_passe(
        g.utilizador_actual,
        palavra_passe_actual,
        nova_palavra_passe,
    )
    if tokens is None:
        return resposta_erro(
            "CREDENCIAIS_INVALIDAS",
            "A palavra-passe actual não está correcta.",
            HTTPStatus.UNAUTHORIZED,
        )
    return _resposta_com_sessao(g.utilizador_actual, tokens, HTTPStatus.OK)
