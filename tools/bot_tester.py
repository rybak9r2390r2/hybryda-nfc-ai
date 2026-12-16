"""Bot-Tester: losowe, ale seedowane sesje i sprawdzanie niezmienników.

Użycie: python3 -m tools.bot_tester [liczba_sesji] [kroków_na_sesję]
Błąd wypisuje seed, który powtarza problem.
"""
from __future__ import annotations

import random
import sys

from server.core import (ALTAR_ROUNDS, CARDS, CONTEXTS, GM_ACTIONS, CHARGE_MAX, DRAGON_GOAL, DRAGON_MAX_NOISE, FOREST_TASKS,
                         MODES, Game)

DEV = "sim_web"
GM = "gm_pilot"


def random_msg(rng: random.Random, holding: int | None) -> dict:
    r = rng.random()
    if holding is not None:
        if r < 0.8:
            return {"type": "card_hold_end", "slot": holding, "duration_ms": rng.randint(0, 3000)}
    slot = rng.choice([1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 0, 13])  # także sloty spoza zakresu
    if r < 0.55:
        return {"type": "card_tap", "slot": slot}
    if r < 0.8:
        return {"type": "card_hold_start", "slot": slot}
    if r < 0.88:
        return {"type": "card_hold_end", "slot": slot, "duration_ms": rng.randint(0, 3000)}
    if r < 0.91:
        return {"type": "reset"}
    if r < 0.93:
        return random_sensor(rng)
    if r < 0.97:
        return {"type": "set_mode", "mode": rng.choice(list(MODES) + ["nieznany"])}
    if rng.random() < 0.5:
        return {"type": "set_context", "context": rng.choice(list(CONTEXTS) + ["zly"])}
    return {"type": "bogus"}


def random_sensor(rng: random.Random) -> dict:
    name = rng.choice(["color", "motion", "light", "sound", "xyz"])
    if name == "color" and rng.random() < 0.9:
        value = {"r": rng.randint(0, 255), "g": rng.randint(0, 255), "b": rng.randint(0, 255)}
    else:
        value = rng.choice([rng.randint(-5, 120), None, "x", {"r": 1}])
    return {"type": "sensor", "sensor": name, "value": value}


def random_gm(rng: random.Random) -> dict:
    action = rng.choice(list(GM_ACTIONS) + ["zly"])
    msg: dict = {"type": "gm_action", "action": action}
    if action == "set_stat":
        msg.update(stat=rng.choice(["hero_hp", "mana", "monster_hp", "xyz"]), value=rng.choice([0, 1, 5, 10, 11, 2.5, "x"]))
    elif action == "set_rate":
        msg["rate"] = rng.choice([0.5, 1.0, 1.5, 2.0, "x"])
    elif action == "change_weather":
        msg["weather"] = rng.choice(["rain", "storm", "xyz", None])
    return msg


def good_reading(sensor: str) -> dict:
    value = {"color": {"r": 10, "g": 200, "b": 10}, "motion": 0, "light": 0, "sound": 0}[sensor]
    return {"type": "sensor", "sensor": sensor, "value": value}


def check_full(s: dict) -> None:
    r = s.get("rpg")
    if r and s["mode"] == "rpg_battle":
        assert 0 <= r["hero_hp"] <= 10 and 0 <= r["monster_hp"] <= 10, "HP poza zakresem"
        assert 0 <= r["mana"] <= 5 and 0 <= r["shield"] <= 6, "mana/tarcza poza zakresem"
        assert (r["status"] == "won") == (r["monster_hp"] == 0), "status wygranej"
        assert (r["status"] == "lost") == (r["hero_hp"] == 0 and r["monster_hp"] > 0), "status porażki"
    e = s.get("escape")
    if e and s["mode"] == "escape":
        assert sorted(e["steps"][:4]) == [1, 2, 3, 4] and e["steps"][4:] == [6, 7, 8, 9, 5, 10]
        assert 0 <= e["idx"] <= len(e["steps"])
        assert (e["status"] == "won") == (e["idx"] == len(e["steps"]))
        assert ("artifact" in s["inventory"]) == (e["idx"] > e["steps"].index(9))
    q = s.get("edu")
    if q and s["mode"] == "edu_quiz":
        assert 0 <= q["q"] < len(q["queue"]) <= 5 + 2 and q["score"] >= 0 and q["dragon_xp"] >= 0
        assert len(q["options"]) == 4 and len(set(q["options"])) == 4
        assert 1 <= q["answer_slot"] <= 4 and q["answer_slot"] not in q["eliminated"]
        assert len(q["eliminated"]) <= 2, "za dużo odrzuconych odpowiedzi"


def check_learner(s: dict) -> None:
    L = s["learner"]
    assert sum(c["seen"] for c in L["cards"].values()) == len(L["reviews"]), "powtórki nie zgadzają się z profilem"
    for c in L["cards"].values():
        assert c["ease"] >= 1.3 and c["interval"] >= 0 and c["reps"] >= 0 and c["seen"] > 0
    for r in L["reviews"]:
        assert 0 <= r["grade"] <= 5 and r["attempts"] >= 1 and r["ms"] >= 0


def check(g: Game, prev_scene: int) -> None:
    s = g.state
    check_learner(s)
    assert 0.5 <= s["gm"]["rate"] <= 1.5 and len(s["gm"]["history"]) <= 200
    assert g.scene_id >= prev_scene, "scene_id zmalał"
    assert s["mode"] in MODES, "zły tryb"
    for k, v in s["charge"].items():
        assert 0 <= v <= CHARGE_MAX, f"ładunek poza zakresem: {k}={v}"
    check_full(s)
    c = s["learner"].get("companion")
    if c:
        assert c["xp"] >= 0 and len(c["memories"]) <= 30 and all(m["text"] for m in c["memories"])
    if s["mode"] == "catalog":
        assert s["catalog"]["context"] in CONTEXTS, "zły kontekst"
    a = s.get("altar")
    if a:
        assert 1 <= a["round"] <= ALTAR_ROUNDS, "zła runda ołtarza"
        assert len(a["sequence"]) == a["round"] + 1, "zła długość kolejności"
        assert a["input"] == a["sequence"][: len(a["input"])], "wpisana kolejność nie jest prefiksem"
        assert len(a["input"]) < len(a["sequence"]) or a["status"] == "won"
        assert all(x in CARDS for x in a["sequence"])
    f = s.get("forest")
    if f:
        assert 0 <= f["task"] <= len(FOREST_TASKS), "zły numer zadania"
        expected = [t["reward"] for t in FOREST_TASKS[: f["task"]]]
        assert s["inventory"] == expected, "ekwipunek nie zgadza się z ukończonymi zadaniami"
        assert (f["status"] == "won") == (f["task"] == len(FOREST_TASKS))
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
    shadow = Game(seed=seed)          # dostaje te same wiadomości, ale bez dubletów
    seqs = {DEV: 0, GM: 0}
    for gg in (g, shadow):
        gg.handle({"type": "device_hello", "device": DEV}, 0)
        gg.handle({"type": "device_hello", "device": GM, "role": "gm"}, 0)
    for i in range(1, steps + 1):
        d = g.state.get("dragon")
        if rng.random() < 0.05:
            msg = {"device": GM, **random_gm(rng)}
        elif g.state["mode"] == "dragon" and d and d["status"] == "playing" and \
                g.holding.get(DEV) is None and rng.random() < 0.85:
            msg = {"device": DEV, "type": "card_tap", "slot": d["goal_slot"]}  # gracz „mądry”
        elif g.state["mode"] == "escape" and g.state["escape"]["status"] == "playing" and rng.random() < 0.85:
            e = g.state["escape"]
            msg = {"device": DEV, "type": "card_tap", "slot": e["steps"][e["idx"]]}
        elif g.state["mode"] == "edu_quiz" and g.state["edu"]["status"] == "playing" and rng.random() < 0.6:
            q = g.state["edu"]
            slot = 10 if q["answered"] else q["answer_slot"]
            msg = {"device": DEV, "type": "card_tap", "slot": slot}
        elif g.state["mode"] == "altar" and g.holding.get(DEV) is None and rng.random() < 0.85:
            a = g.state["altar"]
            nxt = a["sequence"][len(a["input"])] if len(a["input"]) < len(a["sequence"]) else 1
            msg = {"device": DEV, "type": "card_tap", "slot": nxt}
        elif g.state["mode"] == "forest_quest" and g.state["forest"]["status"] == "playing" \
                and rng.random() < 0.85:
            msg = {"device": DEV, **good_reading(FOREST_TASKS[g.state["forest"]["task"]]["sensor"])}
        else:
            msg = {"device": DEV, **random_msg(rng, g.holding.get(DEV))}
        seqs[msg["device"]] += 1
        msg = {**msg, "seq": seqs[msg["device"]], "cid": "bot"}
        prev = g.scene_id
        out = g.handle(msg, i * 100)
        shadow.handle(msg, i * 100)
        if rng.random() < 0.1:             # ponowienie tej samej wiadomości (zgubiona odpowiedź)
            assert g.handle(msg, i * 100 + 1) == [], "duplikat został przetworzony"
        check(g, prev)
        for m in out:
            if m["type"] == "gm_state":
                assert m["to"] == GM
            elif msg["device"] == GM and m["type"] == "error":
                assert m["to"] == GM
            else:
                assert m["to"] == DEV, "wiadomość do złego urządzenia"
        # hold nie może dać więcej niż jednej akcji końcowej na komunikat
        assert sum(m["type"] == "render" for m in out) <= 1
    replayed = Game.replay(g.log, seed=seed)
    assert replayed.state == g.state, "powtórka z logu różni się od stanu"
    assert shadow.state == g.state, "duplikaty zmieniły stan gry"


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
