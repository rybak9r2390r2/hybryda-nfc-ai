"""Serwer HTTP + SSE (tylko biblioteka standardowa, więc działa też w Termuxie na telefonie).

Użycie: python3 -m server.app [--host 0.0.0.0] [--port 8000] [--gm-code KOD]
"""
from __future__ import annotations

import argparse
import hmac
import json
import os
import queue
import socket
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Callable
from urllib.parse import parse_qs, urlparse

from . import story
from .core import RULES_VERSION, Game

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
MAX_BODY = 64 * 1024           # serwer może stać w sieci, więc nie przyjmujemy dużych zapytań
GM_PREFIX = "gm_"              # urządzenia Mistrza Gry mają identyfikatory zaczynające się od "gm_"


def _now_ms() -> int:
    return int(time.time() * 1000)


class GameServer:
    """Stan serwera: gra, kolejki SSE, profil ucznia i log sesji. Bez zmiennych globalnych."""

    def __init__(self, seed: int = 1, data_dir: Path = ROOT / "data", log_dir: Path = ROOT / "logs",
                 clock: Callable[[], int] = _now_ms, gm_code: str | None = None):
        self.profile_path = Path(data_dir) / "profile.json"
        self.console_connected = threading.Event()
        self.story_slot = threading.BoundedSemaphore(1)
        self.clock = clock
        self.gm_code = gm_code or None
        self.seed = seed
        self.game = Game(seed=seed, learner=self._load_profile())
        self.lock = threading.Lock()
        self.outboxes: dict[str, list[queue.Queue]] = {}
        Path(log_dir).mkdir(parents=True, exist_ok=True)
        self.log_path = Path(log_dir) / time.strftime("session-%Y%m%d-%H%M%S.jsonl")
        n = 1
        while self.log_path.exists():           # dwa starty w tej samej sekundzie
            self.log_path = Path(log_dir) / time.strftime(f"session-%Y%m%d-%H%M%S-{n}.jsonl")
            n += 1
        header = {"header": {"seed": seed, "rules_version": RULES_VERSION, "learner": self.game.initial_learner}}
        self.log_path.write_text(json.dumps(header, ensure_ascii=False) + "\n", encoding="utf-8")
        self._saved_sig = self._sig()

    # ---- profil ucznia
    def _load_profile(self) -> dict | None:
        try:
            p = json.loads(self.profile_path.read_text(encoding="utf-8"))
            if isinstance(p, dict) and {"deck", "cards", "reviews"} <= set(p):
                return p
        except (OSError, ValueError):
            pass
        return None

    def _sig(self):
        L = self.game.state["learner"]
        r, c = L["reviews"], L.get("companion", {"xp": 0, "memories": []})
        return (L.get("chapter", 0), len(r), r[-1]["ts"] if r else None, r[-1]["grade"] if r else None, c["xp"], len(c["memories"]))

    def _save_profile(self) -> None:
        self.profile_path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.profile_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(self.game.state["learner"], ensure_ascii=False), encoding="utf-8")
        tmp.replace(self.profile_path)          # zapis atomowy: awaria w trakcie nie psuje profilu

    # ---- uwierzytelnianie Pilota MG
    def code_ok(self, code: str | None) -> bool:
        if not self.gm_code:
            return True
        return code is not None and hmac.compare_digest(code.encode(), self.gm_code.encode())

    def authorize(self, msg: dict, code: str | None) -> int:
        """Zwraca kod HTTP: 0 = wolno, inaczej błąd. Rola gm jest tylko dla identyfikatorów gm_*."""
        dev = msg.get("device")
        is_gm_id = isinstance(dev, str) and dev.startswith(GM_PREFIX)
        if msg.get("role") == "gm" and not is_gm_id:
            return 403
        if is_gm_id and not self.code_ok(code):
            return 403
        return 0

    # ---- przetwarzanie
    def process(self, msg: dict) -> None:
        ts = self.clock()
        with self.lock:
            with self.log_path.open("a", encoding="utf-8") as f:
                f.write(json.dumps({"ts": ts, "msg": msg}, ensure_ascii=False) + "\n")
            out = self.game.handle(msg, ts)
            if msg.get("type") == "device_hello" and msg.get("device") == "sim_web":
                self.console_connected.set()
            sig = self._sig()
            if sig != self._saved_sig:          # zapis profilu tylko po zmianie powtórek (także po cofnięciu)
                self._save_profile()
                self._saved_sig = sig
        self.deliver(out)

    def deliver(self, messages: list[dict]) -> None:
        for m in messages:
            for q in list(self.outboxes.get(m.get("to"), [])):
                q.put(m)

    def snapshot(self) -> dict:
        with self.lock:
            return self.game.snapshot()


def make_handler(srv: GameServer):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *a):  # cisza w konsoli
            pass

        def _code(self, query: dict) -> str | None:
            return self.headers.get("X-GM-Code") or query.get("code", [None])[0]

        def do_GET(self):
            url = urlparse(self.path)
            q = parse_qs(url.query)
            if url.path in ("/cards.js", "/room.css", "/room.js", "/quest.js", "/spark.js", "/spark.css", "/workbench.js"):
                body = (WEB / url.path[1:]).read_bytes()
                self.send_response(200)
                mime = "text/css" if url.path.endswith(".css") else "text/javascript"
                self.send_header("Content-Type", mime + "; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            elif url.path in ("/", "/index.html", "/gm"):
                body = (WEB / ("gm.html" if url.path == "/gm" else "index.html")).read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            elif url.path == "/api/stream":
                dev = q.get("device", [""])[0]
                if not dev:
                    self.send_error(400)
                elif dev.startswith(GM_PREFIX) and not srv.code_ok(self._code(q)):
                    self.send_error(403)
                else:
                    self._stream(dev)
            elif url.path == "/api/state":
                if not srv.code_ok(self._code(q)):   # stan zawiera m.in. poprawne odpowiedzi quizu
                    self.send_error(403)
                    return
                body = json.dumps(srv.snapshot(), ensure_ascii=False).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(body)
            else:
                self.send_error(404)

        def do_POST(self):
            url = urlparse(self.path)
            if url.path not in ("/api/msg", "/api/story"):
                self.send_error(404)
                return
            try:
                n = int(self.headers.get("Content-Length", 0))
            except ValueError:
                self.send_error(400)
                return
            if not 0 <= n <= MAX_BODY:
                self.send_error(413)
                return
            try:
                msg = json.loads(self.rfile.read(n))
                if not isinstance(msg, dict):
                    raise ValueError
            except ValueError:
                self.send_error(400, "bad json")
                return
            if url.path == "/api/story":
                if self.headers.get("X-GM-Code") is None or not srv.code_ok(self._code({})):
                    self.send_error(403)
                    return
                if not srv.story_slot.acquire(blocking=False):
                    self.send_error(429)
                    return
                try:
                    if msg.get("list"):
                        from http.client import HTTPException
                        try:
                            result = {"models": story.models()}
                        except (OSError, ValueError, HTTPException):
                            result = {"models": [], "offline": True}
                    else:
                        with srv.lock:
                            ctx = story.context(srv.game)
                        result = story.draft(ctx, msg.get("model", ""))
                finally:
                    srv.story_slot.release()
                body = json.dumps(result).encode()
                self.send_response(200)
                self.send_header("Content-Type","application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
            status = srv.authorize(msg, self._code(parse_qs(url.query)))
            if status:
                self.send_error(status)
                return
            srv.process(msg)
            self.send_response(204)
            self.end_headers()

        def _stream(self, dev: str):
            q: queue.Queue = queue.Queue()
            srv.outboxes.setdefault(dev, []).append(q)
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            try:
                while True:
                    try:
                        m = q.get(timeout=15)
                        data = f"data: {json.dumps(m, ensure_ascii=False)}\n\n"
                    except queue.Empty:
                        data = ": ping\n\n"
                    self.wfile.write(data.encode())
                    self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError, OSError):
                pass
            finally:
                srv.outboxes[dev].remove(q)

    return Handler


def make_http_server(srv: GameServer, host: str = "127.0.0.1", port: int = 8000) -> ThreadingHTTPServer:
    httpd = ThreadingHTTPServer((host, port), make_handler(srv))
    httpd.daemon_threads = True
    return httpd


def _lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))     # UDP: nic nie jest wysyłane, system tylko wybiera interfejs
            return s.getsockname()[0]
    except OSError:
        return "<adres-telefonu>"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--host", default="127.0.0.1", help="0.0.0.0 = dostępny dla innych urządzeń w sieci")
    ap.add_argument("--port", type=int, default=8000)
    ap.add_argument("--gm-code", default=os.environ.get("HYBRYDA_GM_CODE"),
                    help="kod dostępu dla Pilota MG (lub zmienna HYBRYDA_GM_CODE)")
    a = ap.parse_args()
    srv = GameServer(gm_code=a.gm_code)
    httpd = make_http_server(srv, a.host, a.port)
    shown = _lan_ip() if a.host == "0.0.0.0" else a.host
    print(f"Symulator: http://{shown}:{a.port}   Pilot MG: http://{shown}:{a.port}/gm", flush=True)
    if a.host != "127.0.0.1" and not srv.gm_code:
        print("UWAGA: serwer jest dostępny w sieci, a Pilot MG nie ma kodu (--gm-code).", flush=True)
    httpd.serve_forever()


if __name__ == "__main__":
    main()
