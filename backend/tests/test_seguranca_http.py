"""Fronteiras HTTP, origens e tipos de conteúdo."""


def test_origem_permitida_recebe_cors_explicito(cliente):
    resposta = cliente.get(
        "/api/v1/saude",
        headers={"Origin": "http://127.0.0.1:8765"},
    )

    assert resposta.status_code == 200
    assert resposta.headers["Access-Control-Allow-Origin"] == "http://127.0.0.1:8765"
    assert resposta.headers["Access-Control-Allow-Credentials"] == "true"
    assert "Origin" in resposta.headers.getlist("Vary")


def test_origem_desconhecida_e_recusada(cliente):
    resposta = cliente.get(
        "/api/v1/saude",
        headers={"Origin": "https://origem-maliciosa.example"},
    )

    assert resposta.status_code == 403
    assert resposta.get_json()["erro"]["codigo"] == "ORIGEM_NAO_PERMITIDA"
    assert "Access-Control-Allow-Origin" not in resposta.headers


def test_pedido_cruzado_que_altera_estado_e_recusado(app, cliente):
    @app.post("/api/v1/escrita-controlada")
    def escrita_controlada():
        return {"dados": {}, "meta": {}}

    resposta = cliente.post(
        "/api/v1/escrita-controlada",
        json={},
        headers={"Sec-Fetch-Site": "cross-site"},
    )

    assert resposta.status_code == 403


def test_escrita_com_corpo_exige_json(app, cliente):
    @app.post("/api/v1/json-controlado")
    def json_controlado():
        return {"dados": {}, "meta": {}}

    resposta = cliente.post(
        "/api/v1/json-controlado",
        data="texto",
        content_type="text/plain",
    )

    assert resposta.status_code == 415
    assert resposta.get_json()["erro"]["codigo"] == "TIPO_CONTEUDO_NAO_SUPORTADO"


def test_preflight_permitido_nao_executa_a_rota(cliente):
    resposta = cliente.options(
        "/api/v1/auth/login",
        headers={
            "Origin": "http://127.0.0.1:8765",
            "Access-Control-Request-Method": "POST",
        },
    )

    assert resposta.status_code == 204
    assert resposta.headers["Access-Control-Allow-Origin"] == "http://127.0.0.1:8765"


def test_host_nao_confiavel_e_recusado(app, cliente):
    app.config["TRUSTED_HOSTS"] = ("permitido.test",)

    resposta = cliente.get("/api/v1/saude", base_url="http://malicioso.test")

    assert resposta.status_code == 400
    assert resposta.get_json()["erro"]["codigo"] == "PEDIDO_INVALIDO"
