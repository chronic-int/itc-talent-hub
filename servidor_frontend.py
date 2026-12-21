"""Servidor estático local para rever o front-end durante o desenvolvimento."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class ServidorFrontend(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Cada revisão deve receber os ficheiros actuais, mesmo após abrir uma aba nova.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    pasta_frontend = Path(__file__).resolve().parent / "frontend"
    handler = partial(ServidorFrontend, directory=str(pasta_frontend))
    with ThreadingHTTPServer(("127.0.0.1", 8765), handler) as servidor:
        print("ITC Talent Hub: http://127.0.0.1:8765/pages/index.html", flush=True)
        servidor.serve_forever()
