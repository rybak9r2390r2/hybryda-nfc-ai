"""Symulacja terenowa: prawdziwy serwer HTTP + zawodna sieć (gubione zapytania i odpowiedzi,
zrywane połączenia, brak kodu dostępu). Zegar jest fałszywy, więc test trwa sekundy, nie minuty.

Użycie: python3 -m tools.field_sim [--seed N] [--loss 0.3] [--resp-loss 0.2]
"""
from __future__ import annotations

import argparse
import http.client
import json
import random
import tempfile
import threading
import time
from pathlib import Path

from server.app import GameServer, make_http_server
from server.core import Game

CODE = "4321"
CALM = {"color": {"r": 200, "g": 30, "b": 30}, "motion": 60, "light": 80, "sound": 50}
GOOD = {"color": {"r": 10, "g": 200, "b": 10}, "motion": 0, "light": 0, "sound": 0}


class FakeClock:
    def __init__(self):
        self.t = 1_000_000
        self._lock = threading.Lock()

    def __call__(self) -> int:
        with self._lock:
            return self.t

    def advance(self, ms: int) -> None:
        with self._lock:
            self.t += ms


class Device:
    """Klient jak przeglądarka: numeruje wiadomości i ponawia je do skutku, a sieć gubi ruch."""

    def __init__(self, port: int, dev: str, clock: FakeClock, rng: random.Random, loss: float,
                 resp_loss: float, code: str | None = None):
        self.port, self.dev, self.clock, self.rng = port, dev, clock, rng
        self.loss, self.resp_loss, self.code = loss, resp_loss, code
        self.cid = f"{dev}-{rng.randrange(10**9)}"
        self.seq = 0
        self.stats = {"sent": 0, "lost_requests": 0, "lost_responses": 0}
        self.inbox: list[dict] = []
        self._stream_sock = None

    def _http(self, method: str, path: str, body: dict | None = None, headers: dict | None = None):
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        h = dict(headers or {})
        if self.code is not None:
            h["X-GM-Code"] = self.code
        try:
            c.request(method, path, body=json.dumps(body) if body is not None else None, headers=h)
            r = c.getresponse()
            data = r.read()
            return r.status, data
        finally:
            c.close()

    def send(self, msg: dict, *, retries: int = 80) -> int:
        m = {"device": self.dev, **msg, "seq": self.seq, "cid": self.cid}
        self.last = m
        self.seq += 1
        for _ in range(retries):
            self.stats["sent"] += 1
            if self.rng.random() < self.loss:
                self.stats["lost_requests"] += 1
                self.clock.advance(50)
                continue
            status, _ = self._http("POST", "/api/msg", m)
            if status == 204 and self.rng.random() < self.resp_loss:
                self.stats["lost_responses"] += 1   # serwer przetworzył, klient o tym nie wie
                self.clock.advance(50)
                continue
            return status
        raise RuntimeError(f"{self.dev}: wiadomość nie dotarła po {retries} próbach")

    def resend_last(self) -> int:
        """Wymuszony dublet: ta sama wiadomość (ten sam seq) po raz drugi, jak po zgubionej odpowiedzi."""
        return self._http("POST", "/api/msg", self.last)[0]

    def hello(self, role: str | None = None) -> int:
        return self.send({"type": "device_hello", **({"role": role} if role else {})})

    def connect_stream(self) -> None:
        self.disconnect_stream()
        c = http.client.HTTPConnection("127.0.0.1", self.port, timeout=30)
        q = f"/api/stream?device={self.dev}" + (f"&code={self.code}" if self.code else "")
        c.request("GET", q)
        self._stream_sock = c.sock           # po getresponse() połączenie oddaje gniazdo odpowiedzi
        r = c.getresponse()
        if r.status != 200:
            return

        def read():
            try:
                while True:
                    line = r.readline()
                    if not line:
                        return
                    if line.startswith(b"data: "):
                        self.inbox.append(json.loads(line[6:]))
            except (OSError, ValueError, http.client.HTTPException):
                return
        threading.Thread(target=read, daemon=True).start()

    def disconnect_stream(self) -> None:
        if self._stream_sock:
            try:
                self._stream_sock.shutdown(2)
            except OSError:
                pass
            self._stream_sock.close()
            self._stream_sock = None

    def wait_for(self, pred, timeout: float = 3.0) -> dict | None:
        end = time.time() + timeout
        while time.time() < end:
            for m in reversed(self.inbox):
                if pred(m):
                    return m
            time.sleep(0.01)
        return None


def _state(srv: GameServer) -> dict:
    return srv.snapshot()["state"]


def run(seed: int = 1, loss: float = 0.3, resp_loss: float = 0.2) -> dict:
    results: dict[str, tuple[bool, str]] = {}

    def check(name: str, ok: bool, detail: str = "") -> None:
        results[name] = (bool(ok), detail)

    rng = random.Random(seed)
    clock = FakeClock()
    with tempfile.TemporaryDirectory() as tmp:
        srv = GameServer(seed=seed, data_dir=Path(tmp) / "data", log_dir=Path(tmp) / "logs", clock=clock, gm_code=CODE)
        httpd = make_http_server(srv, "127.0.0.1", 0)
        port = httpd.server_address[1]
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        con = Device(port, "sim_web", clock, rng, loss, resp_loss)
        gm = Device(port, "gm_pilot", clock, rng, loss, resp_loss, code=CODE)
        con.connect_stream()
        gm.connect_stream()
        con.hello()
        gm.hello("gm")

        # 1. Zadania terenowe przy dużych stratach: wszystkie cztery nagrody mimo ponowień
        con.send({"type": "set_mode", "mode": "forest_quest"})
        for _ in range(600):
            st = _state(srv)["forest"]
            if st["status"] == "won":
                break
            task = ["color", "motion", "light", "sound"][st["task"]]
            clock.advance(100)
            con.send({"type": "sensors", "readings": {**CALM, task: GOOD[task]}})
        s = _state(srv)
        check("teren: wszystkie 4 nagrody mimo strat",
              s["forest"]["status"] == "won" and s["inventory"] == ["crystal_nature", "crystal_balance", "spell_shadow", "skill_stealth"],
              f"zadanie {s['forest']['task']}/4, ponowienia: {con.stats['lost_requests'] + con.stats['lost_responses']}")

        # 2. Dublety: każda karta liczy się dokładnie raz, choć odpowiedzi ginęły
        con.send({"type": "set_mode", "mode": "dragon"})
        taps = 0
        while _state(srv)["dragon"]["status"] == "playing" and taps < 20:
            con.send({"type": "card_tap", "slot": _state(srv)["dragon"]["goal_slot"]})
            con.resend_last()
            con.resend_last()
            taps += 1
        d = _state(srv)["dragon"]
        check("karty: 5 poprawnych kliknięć = 5 punktów, brak hałasu",
              d["status"] == "won" and d["progress"] == 5 and d["noise"] == 0 and taps == 5,
              f"kliknięć {taps}, odrzuconych dubletów w logu: {len(srv.game.dups)}")
        check("dublety faktycznie wystąpiły w teście", len(srv.game.dups) >= 10, f"{len(srv.game.dups)}")

        # 3. Pauza z telefonu MG: kliknięcia w czasie pauzy nie zmieniają gry
        con.send({"type": "reset"})
        gm.send({"type": "gm_action", "action": "pause"})
        before = json.dumps(_state(srv)["dragon"], sort_keys=True)
        for _ in range(5):
            con.send({"type": "card_tap", "slot": 1})
        gm.send({"type": "gm_action", "action": "pause"})
        check("pauza: kliknięcia ignorowane", json.dumps(_state(srv)["dragon"], sort_keys=True) == before)

        # 4. Cofnięcie przy zawodnej sieci
        goal = _state(srv)["dragon"]["goal_slot"]
        con.send({"type": "card_tap", "slot": goal})
        gm.send({"type": "gm_action", "action": "undo"})
        check("cofnięcie działa mimo strat", _state(srv)["dragon"]["progress"] == 0)

        # 5. Burza ponownych połączeń: postęp się nie gubi, ekran wraca
        for _ in range(3):
            con.send({"type": "card_tap", "slot": _state(srv)["dragon"]["goal_slot"]})
        progress = _state(srv)["dragon"]["progress"]
        ok_resync = True
        for _ in range(15):
            con.disconnect_stream()
            con.inbox.clear()
            con.connect_stream()
            con.hello()
            m = con.wait_for(lambda m: m.get("type") == "render")
            ok_resync &= bool(m and m["screen"] == "dragon" and m["progress"] == progress)
        check("ponowne połączenia: stan i ekran wracają bez resetu",
              ok_resync and _state(srv)["dragon"]["progress"] == progress, f"postęp {progress}")

        # 6. Dostęp: bez kodu, zły kod, fałszywa rola, za duże zapytanie
        anon = Device(port, "gm_pilot", clock, rng, 0, 0)
        wrong = Device(port, "gm_pilot", clock, rng, 0, 0, code="0000")
        spoof = Device(port, "sim_web", clock, rng, 0, 0)
        check("brak kodu GM = 403", anon.send({"type": "gm_action", "action": "reward"}) == 403)
        check("zły kod GM = 403", wrong.send({"type": "gm_action", "action": "reward"}) == 403)
        check("konsola nie może przyjąć roli gm", spoof.send({"type": "device_hello", "role": "gm"}) == 403)
        status, _ = anon._http("GET", "/api/state")
        check("stan gry bez kodu = 403", status == 403)
        status, _ = gm._http("GET", "/api/state")
        check("stan gry z kodem = 200", status == 200)
        c = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
        c.request("POST", "/api/msg", body="x" * 70000, headers={"Content-Length": "70000"})
        check("za duże zapytanie = 413", c.getresponse().status == 413)
        c.close()

        # 7. Wierność logu: odtworzenie zapisanego pliku daje ten sam stan, mimo dubletów i strat
        lines = [json.loads(x) for x in srv.log_path.read_text(encoding="utf-8").splitlines() if x.strip()]
        header = lines[0]["header"]
        replayed = Game.replay(lines[1:], seed=header["seed"], learner=header["learner"])
        check("log sesji odtwarza dokładny stan", replayed.state == srv.game.state, f"{len(lines) - 1} zdarzeń")

        # 8. Przepustowość (orientacyjna, na tym komputerze, nie na telefonie)
        bench = Device(port, "sim_web", clock, rng, 0, 0)
        bench.cid = "bench"
        con.send({"type": "set_mode", "mode": "scan_and_charge"})
        t0 = time.time()
        n = 300
        for _ in range(n):
            bench.send({"type": "card_tap", "slot": 1})
        rate = n / (time.time() - t0)
        check("przepustowość > 50 komunikatów/s", rate > 50, f"{rate:.0f} komunikatów/s")

        con.disconnect_stream()
        gm.disconnect_stream()
        httpd.shutdown()
    return results


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--loss", type=float, default=0.3, help="odsetek zgubionych zapytań")
    ap.add_argument("--resp-loss", type=float, default=0.2, help="odsetek zgubionych odpowiedzi")
    a = ap.parse_args()
    res = run(a.seed, a.loss, a.resp_loss)
    for name, (ok, detail) in res.items():
        print(("OK    " if ok else "BŁĄD ") + name + (f"  [{detail}]" if detail else ""))
    return 0 if all(ok for ok, _ in res.values()) else 1


if __name__ == "__main__":
    raise SystemExit(main())
