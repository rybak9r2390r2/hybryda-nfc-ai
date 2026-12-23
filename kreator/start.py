"""Uruchamia kreator na tym komputerze. Wystarczy sam Python, bez dodatkowych pakietów."""
import argparse
import http.server
import json
import os
import pathlib
import secrets
import socket
import urllib.request
import webbrowser

ROOT = pathlib.Path(__file__).resolve().parent / "dist"
MARK = "Dolina-Kreator"


class Handler(http.server.SimpleHTTPRequestHandler):
    # Windows bywa źle skonfigurowany i podaje dla .js typ, którego przeglądarka nie uruchomi.
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".webmanifest": "application/manifest+json"}
    phone_url = None  # adres dla telefonu, tylko w trybie --phone
    parcels = {}  # przygody czekające na telefon, wyłącznie w pamięci

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("X-App", MARK)
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        if not self.path.startswith("/api/"):
            return super().do_GET()
        body = self.parcels.get(self.path.removeprefix("/api/przygoda/")) if self.phone_url else None
        self.reply(200 if body else 404, body or b"{}")

    def do_PUT(self):
        # Wysyłać może tylko ten komputer i tylko sama aplikacja, a nie obca strona otwarta w przeglądarce.
        local = self.client_address[0] == "127.0.0.1" and self.headers.get("Host") == f"localhost:{self.server.server_port}"
        size = int(self.headers.get("Content-Length") or 0) if (self.headers.get("Content-Length") or "0").isdigit() else 0
        if self.path != "/api/przygoda" or not local or self.headers.get("X-Kreator") != "1":
            return self.reply(403)
        if not self.phone_url:
            return self.reply(409)
        if not 0 < size <= 80_000_000:
            return self.reply(413)
        token = secrets.token_urlsafe(18)
        self.parcels.clear()
        self.parcels[token] = self.rfile.read(size)
        self.reply(200, json.dumps({"url": f"{self.phone_url}#odbierz={token}"}).encode())

    def reply(self, code, body=b"{}"):
        self.close_connection = True
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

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


def home_address():
    """Adres tego komputera w domowej sieci. Samo connect() dla UDP niczego nie wysyła."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("10.255.255.255", 1))
            return s.getsockname()[0]
        except OSError:
            return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8791)
    ap.add_argument("--no-browser", action="store_true")
    ap.add_argument("--phone", action="store_true", help="wpuszcza też telefony z tej samej sieci Wi-Fi")
    a = ap.parse_args()
    # Port jest stały, bo przeglądarka przechowuje przygody osobno dla każdego adresu.
    url = f"http://localhost:{a.port}/"
    try:
        if a.phone and running(url):
            print("Najpierw zamknij otwarte okno kreatora, a potem uruchom TELEFON.bat jeszcze raz.")
            return 1
        server = Server(("0.0.0.0" if a.phone else "127.0.0.1", a.port), Handler)
    except OSError:
        if running(url):
            print("Kreator już działa:", url)
            if not a.no_browser:
                webbrowser.open(url)
            return 0
        print(f"Port {a.port} zajmuje inny program. Zamknij go i spróbuj ponownie.")
        return 1
    if a.phone:
        ip = home_address()
        if ip:
            Handler.phone_url = f"http://{ip}:{a.port}/"
            print("Tryb telefonu włączony. Telefony z tego Wi-Fi mogą otworzyć:", Handler.phone_url)
        else:
            print("Nie widzę domowej sieci. Połącz komputer z Wi-Fi i uruchom ponownie.")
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
