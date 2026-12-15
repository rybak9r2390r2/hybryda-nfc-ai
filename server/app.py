"""Serwer HTTP + SSE (tylko biblioteka standardowa). Transport dla rdzenia gry."""
from __future__ import annotations

import json
import queue
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from .core import RULES_VERSION, Game

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
LOG_DIR = ROOT / "logs"
PROFILE_PATH = ROOT / "data" / "profile.json"   # trwały profil ucznia (MikroNauka), poza repozytorium
SEED = 1


def load_profile() -> dict | None:
    try:
        p = json.loads(PROFILE_PATH.read_text(encoding="utf-8"))
        if isinstance(p, dict) and {"deck", "cards", "reviews"} <= set(p):
            return p
    except (OSError, ValueError):
        pass
    return None


def save_profile(learner: dict) -> None:
    PROFILE_PATH.parent.mkdir(exist_ok=True)
    tmp = PROFILE_PATH.with_suffix(".tmp")
    tmp.write_text(json.dumps(learner, ensure_ascii=False), encoding="utf-8")
    tmp.replace(PROFILE_PATH)   # zapis atomowy: awaria w trakcie nie psuje profilu


_profile = load_profile()
game = Game(seed=SEED, learner=_profile)
# Jeden plik logu na uruchomienie. Nagłówek ma wszystko, czego potrzeba do wiernego odtworzenia sesji.
LOG_PATH = LOG_DIR / time.strftime("session-%Y%m%d-%H%M%S.jsonl")
_saved_sig = None


def _sig(learner: dict):
    r = learner["reviews"]
    return (len(r), r[-1]["ts"] if r else None, r[-1]["grade"] if r else None)


def start_log() -> None:
    LOG_DIR.mkdir(exist_ok=True)
    header = {"header": {"seed": SEED, "rules_version": RULES_VERSION, "learner": game.initial_learner}}
    LOG_PATH.write_text(json.dumps(header, ensure_ascii=False) + "\n", encoding="utf-8")


lock = threading.Lock()
outboxes: dict[str, list[queue.Queue]] = {}  # device -> kolejki połączeń SSE


def deliver(messages: list[dict]) -> None:
    for m in messages:
        for q in outboxes.get(m.get("to"), []):
            q.put(m)


def process(msg: dict) -> None:
    global _saved_sig
    ts = int(time.time() * 1000)
    with lock:
        with LOG_PATH.open("a", encoding="utf-8") as f:
            f.write(json.dumps({"ts": ts, "msg": msg}, ensure_ascii=False) + "\n")
        out = game.handle(msg, ts)
        sig = _sig(game.state["learner"])
        if sig != _saved_sig:                 # zapis profilu tylko po zmianie powtórek (także po cofnięciu)
            save_profile(game.state["learner"])
            _saved_sig = sig
    deliver(out)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):  # cisza w konsoli
        pass

    def do_GET(self):
        url = urlparse(self.path)
        if url.path in ("/", "/index.html", "/gm"):
            body = (WEB / ("gm.html" if url.path == "/gm" else "index.html")).read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        elif url.path == "/api/stream":
            dev = parse_qs(url.query).get("device", [""])[0]
            if not dev:
                self.send_error(400)
                return
            self._stream(dev)
        elif url.path == "/api/state":
            with lock:
                body = json.dumps(game.snapshot(), ensure_ascii=False).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_error(404)

    def do_POST(self):
        if urlparse(self.path).path != "/api/msg":
            self.send_error(404)
            return
        try:
            n = int(self.headers.get("Content-Length", 0))
            msg = json.loads(self.rfile.read(n))
            if not isinstance(msg, dict):
                raise ValueError
        except ValueError:
            self.send_error(400, "bad json")
            return
        process(msg)
        self.send_response(204)
        self.end_headers()

    def _stream(self, dev: str):
        q: queue.Queue = queue.Queue()
        outboxes.setdefault(dev, []).append(q)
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
        except (BrokenPipeError, ConnectionResetError):
            pass
        finally:
            outboxes[dev].remove(q)


def main(port: int = 8000) -> None:
    start_log()
    global _saved_sig
    _saved_sig = _sig(game.state["learner"])
    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    srv.daemon_threads = True
    print(f"Symulator: http://localhost:{port}")
    srv.serve_forever()


if __name__ == "__main__":
    main()
