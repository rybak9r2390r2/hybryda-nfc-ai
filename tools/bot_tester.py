"""Bot-Tester: losowe, ale seedowane sesje i sprawdzanie niezmienników.

Użycie: python3 -m tools.bot_tester [liczba_sesji] [kroków_na_sesję]
Błąd wypisuje seed, który powtarza problem.
"""
from __future__ import annotations

import random
import sys

from server.core import CARDS, CHARGE_MAX, DRAGON_GOAL, DRAGON_MAX_NOISE, MODES, Game

DEV = "sim_web"


def random_msg(rng: random.Random, holding: int | None) -> dict:
    r = rng.random()
    if holding is not None:
        if r < 0.8:
            return {"type": "card_hold_end", "slot": holding, "duration_ms": rng.randint(0, 3000)}
    slot = rng.choice([1, 2, 3, 4, 4, 5, 12, 0])  # także sloty spoza 1A
    if r < 0.55:
        return {"type": "card_tap", "slot": slot}
    if r < 0.8:
        return {"type": "card_hold_start", "slot": slot}
    if r < 0.88:
        return {"type": "card_hold_end", "slot": slot, "duration_ms": rng.randint(0, 3000)}
    if r < 0.93:
        return {"type": "reset"}
    if r < 0.97:
        return {"type": "set_mode", "mode": rng.choice(list(MODES) + ["nieznany"])}
    return {"type": "bogus"}


def check(g: Game, prev_scene: int) -> None:
    s = g.state
    assert g.scene_id >= prev_scene, "scene_id zmalał"
    assert s["mode"] in MODES, "zły tryb"
    for k, v in s["charge"].items():
        assert 0 <= v <= CHARGE_MAX, f"ładunek poza zakresem: {k}={v}"
    d = s.get("dragon")
    if d:
        assert 0 <= d["progress"] <= DRAGON_GOAL, "postęp poza zakresem"
        assert 0 <= d["noise"] <= DRAGON_MAX_NOISE, "hałas poza zakresem"
        assert d["goal_slot"] in CARDS
        assert (d["status"] == "won") == (d["progress"] == DRAGON_GOAL)
        assert (d["status"] == "lost") == (d["noise"] == DRAGON_MAX_NOISE)


def run_session(seed: int, steps: int) -> None:
    rng = random.Random(seed)
    g = Game(seed=seed)
    g.handle({"type": "device_hello", "device": DEV}, 0)
    for i in range(1, steps + 1):
        d = g.state.get("dragon")
        if g.state["mode"] == "dragon" and d and d["status"] == "playing" and \
                g.holding.get(DEV) is None and rng.random() < 0.85:
            msg = {"device": DEV, "type": "card_tap", "slot": d["goal_slot"]}  # gracz „mądry”
        else:
            msg = {"device": DEV, **random_msg(rng, g.holding.get(DEV))}
        prev = g.scene_id
        out = g.handle(msg, i * 10)
        check(g, prev)
        for m in out:
            assert m["to"] == DEV, "wiadomość do złego urządzenia"
        # hold nie może dać więcej niż jednej akcji końcowej na komunikat
        assert sum(m["type"] == "render" for m in out) <= 1
    replayed = Game.replay(g.log, seed=seed)
    assert replayed.state == g.state, "powtórka z logu różni się od stanu"


def main() -> int:
    sessions = int(sys.argv[1]) if len(sys.argv) > 1 else 500
    steps = int(sys.argv[2]) if len(sys.argv) > 2 else 200
    for seed in range(sessions):
        try:
            run_session(seed, steps)
        except AssertionError as e:
            print(f"BŁĄD seed={seed}: {e}")
            return 1
    print(f"OK: {sessions} sesji x {steps} kroków, wszystkie niezmienniki spełnione")
    return 0


if __name__ == "__main__":
    sys.exit(main())
