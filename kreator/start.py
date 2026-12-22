"""Uruchamia kreator na tym komputerze. Wystarczy sam Python, bez dodatkowych pakietów."""
import argparse
import http.server
import os
import pathlib
import urllib.request
import webbrowser

ROOT = pathlib.Path(__file__).resolve().parent / "dist"
MARK = "Dolina-Kreator"


class Handler(http.server.SimpleHTTPRequestHandler):
    # Windows bywa źle skonfigurowany i podaje dla .js typ, którego przeglądarka nie uruchomi.
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".css": "text/css", ".html": "text/html"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("X-App", MARK)
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(http.server.ThreadingHTTPServer):
    # Na Windows ponowne użycie adresu pozwoliłoby dwóm programom zająć ten sam port.
    allow_reuse_address = os.name != "nt"


def running(url):
    try:
        with urllib.request.urlopen(url, timeout=2) as r:
            return r.headers.get("X-App") == MARK
    except OSError:
        return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8791)
    ap.add_argument("--no-browser", action="store_true")
    a = ap.parse_args()
    # Port jest stały, bo przeglądarka przechowuje przygody osobno dla każdego adresu.
    url = f"http://localhost:{a.port}/"
    try:
        server = Server(("127.0.0.1", a.port), Handler)
    except OSError:
        if running(url):
            print("Kreator już działa:", url)
            if not a.no_browser:
                webbrowser.open(url)
            return 0
        print(f"Port {a.port} zajmuje inny program. Zamknij go i spróbuj ponownie.")
        return 1
    print("Kreator przygód działa:", url, "\nZostaw to okno otwarte. Koniec: Ctrl+C.", flush=True)
    if not a.no_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
