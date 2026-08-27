"""Contrato mínimo e seguro para a Preview da API na Vercel."""

import json
from pathlib import Path


RAIZ_PROJECTO = Path(__file__).resolve().parents[2]


def test_configuracao_vercel_encaminha_apenas_api_para_flask():
    configuracao = json.loads(
        (RAIZ_PROJECTO / "vercel.json").read_text(encoding="utf-8")
    )

    assert configuracao["outputDirectory"] == "frontend"
    assert configuracao["rewrites"] == [
        {
            "source": "/api/v1/:path*",
            "destination": "/api/index",
        }
    ]
    assert configuracao["functions"]["api/index.py"]["maxDuration"] == 30
    assert "env" not in configuracao


def test_env_e_segredos_ficam_fora_do_envio_directo_para_vercel():
    ignorados = {
        linha.strip()
        for linha in (RAIZ_PROJECTO / ".vercelignore")
        .read_text(encoding="utf-8")
        .splitlines()
        if linha.strip() and not linha.startswith("#")
    }

    assert {".env", ".env.*", "secrets/", ".venv/"} <= ignorados
