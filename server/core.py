"""Rdzeń gry Etapu 1A. Czysta logika: bez I/O, deterministyczna.

Wejście: komunikaty JSON od urządzeń. Wyjście: lista komunikatów adresowanych
do urządzeń. Każde wejście trafia do logu zdarzeń, z którego można odtworzyć stan.
"""
from __future__ import annotations

import random
from typing import Any

RULES_VERSION = "1B.0"

# Sloty 1-4 (Etap 1A). Pozostałe sloty dojdą w Etapie 2A.
CARDS = {
    1: {"symbol": "fire", "name": "Ogień", "color": "#e53935"},
    2: {"symbol": "water", "name": "Woda", "color": "#1e88e5"},
    3: {"symbol": "nature", "name": "Natura", "color": "#43a047"},
    4: {"symbol": "wind", "name": "Wiatr", "color": "#90a4ae"},
}

MODE = "scan_and_charge"
MODE_DRAGON = "dragon"
MODES = (MODE, MODE_DRAGON)

# "Nie obudź smoka!": smok śni o wybranym żywiole, trzeba podać właściwą kartę.
# Zły slot albo przytrzymanie (hałas) zwiększa hałas. Pełny hałas budzi smoka.
DRAGON_GOAL = 5
DRAGON_MAX_NOISE = 3
CHARGE_MAX = 100
CHARGE_PER_100MS = 5
MIN_HOLD_MS = 300  # krócej niż to = nie jest przytrzymaniem


class Game:
    def __init__(self, seed: int = 0, session_id: str = "adventure_001"):
        self.seed = seed
        self.rng = random.Random(seed)
        self.scene_id = 0
        self.devices: dict[str, dict[str, Any]] = {}
        self.holding: dict[str, int | None] = {}  # device -> slot w trakcie hold
        self.state: dict[str, Any] = self._fresh_state(session_id)
        self.log: list[dict[str, Any]] = []

    def _fresh_state(self, session_id: str) -> dict[str, Any]:
        return {
            "session_id": session_id,
            "mode": MODE,
            "round": 0,
            "active_player": "player_1",
            "players": [],
            "inventory": [],
            "companions": [],
            "board": None,
            "quests": [],
            "world_flags": {},
            "score_history": [],
            "charge": {str(s): 0 for s in CARDS},
            "rules_version": RULES_VERSION,
        }

    # ------------------------------------------------------------------ API
    def handle(self, msg: dict[str, Any], ts: int) -> list[dict[str, Any]]:
        """Przetwarza jeden komunikat. `ts` = znacznik czasu w ms (dostarcza wywołujący)."""
        self.log.append({"ts": ts, "msg": msg})
        return self._dispatch(msg, ts)

    def snapshot(self) -> dict[str, Any]:
        return {"scene_id": self.scene_id, "state": self.state, "devices": sorted(self.devices)}

    @classmethod
    def replay(cls, log: list[dict[str, Any]], seed: int = 0) -> "Game":
        g = cls(seed=seed)
        for entry in log:
            g.handle(entry["msg"], entry["ts"])
        return g

    # ------------------------------------------------------------- internals
    def _dispatch(self, msg: dict[str, Any], ts: int) -> list[dict[str, Any]]:
        kind = msg.get("type")
        dev = msg.get("device")
        if kind == "device_hello":
            if not isinstance(dev, str) or not dev:
                return []
            self.devices[dev] = {"role": msg.get("role", "console"), "since": ts}
            self.holding[dev] = None
            return self._welcome(dev)
        if dev not in self.devices:
            return [self._err(dev, "unknown_device")]
        if kind == "reset":
            return self._reset(dev)
        if kind == "set_mode":
            return self._set_mode(dev, msg.get("mode"))
        if kind in ("card_tap", "card_hold_start", "card_hold_end"):
            slot = msg.get("slot")
            if slot not in CARDS:
                return [self._err(dev, "slot_not_available")]
            if kind == "card_tap":
                return self._tap(dev, slot)
            if kind == "card_hold_start":
                return self._hold_start(dev, slot)
            return self._hold_end(dev, slot, int(msg.get("duration_ms", 0)))
        return [self._err(dev, "unknown_type")]

    def _welcome(self, dev: str) -> list[dict[str, Any]]:
        self.scene_id += 1
        return [self._render(dev, "idle"), self._narrate(dev, "Przyłóż kartę do czytnika.")]

    def _reset(self, dev: str) -> list[dict[str, Any]]:
        mode = self.state["mode"]
        self.state = self._fresh_state(self.state["session_id"])
        self.holding = {d: None for d in self.devices}
        self.scene_id += 1  # unieważnia kolejkę narratora
        if mode == MODE_DRAGON:
            self.state["mode"] = MODE_DRAGON
            self._dragon_new()
            return self._dragon_view(dev, "Zaczynamy od nowa.")
        return [self._render(dev, "idle"), self._narrate(dev, "Zaczynamy od nowa.")]

    def _set_mode(self, dev: str, mode: Any) -> list[dict[str, Any]]:
        if mode not in MODES:
            return [self._err(dev, "unknown_mode")]
        self.state = self._fresh_state(self.state["session_id"])
        self.state["mode"] = mode
        self.holding = {d: None for d in self.devices}
        self.scene_id += 1
        if mode == MODE_DRAGON:
            self._dragon_new()
            return self._dragon_view(dev, "Smok śpi. Nie obudź go!")
        return [self._render(dev, "idle"), self._narrate(dev, "Przyłóż kartę do czytnika.")]

    # -------------------------------------------------------- Nie obudź smoka
    def _dragon_new(self) -> None:
        self.state["dragon"] = {
            "progress": 0, "noise": 0, "status": "playing",
            "goal_slot": self.rng.choice(sorted(CARDS)),
        }

    def _dragon_view(self, dev: str, text: str, screen: str = "dragon") -> list[dict[str, Any]]:
        d = self.state["dragon"]
        out = self._render(dev, screen, slot=d["goal_slot"])
        out.update(progress=d["progress"], goal=DRAGON_GOAL, noise=d["noise"], max_noise=DRAGON_MAX_NOISE)
        return [out, self._narrate(dev, text)]

    def _dragon_tap(self, dev: str, slot: int) -> list[dict[str, Any]]:
        d = self.state["dragon"]
        self.scene_id += 1
        if d["status"] != "playing":
            self._dragon_new()
            return self._dragon_view(dev, "Nowa gra. Smok znów śpi.")
        self.state["round"] += 1
        if slot != d["goal_slot"]:
            return self._dragon_noise(dev, "To nie to, czego chce smok!")
        d["progress"] += 1
        self.state["score_history"].append({"action": "dragon_ok", "slot": slot})
        if d["progress"] >= DRAGON_GOAL:
            d["status"] = "won"
            return self._dragon_view(dev, "Smok uśmiecha się przez sen. Wygrałeś!", "dragon_win")
        d["goal_slot"] = self.rng.choice(sorted(CARDS))
        return self._dragon_view(dev, f"Cicho. Smok śni o: {CARDS[d['goal_slot']]['name']}.")

    def _dragon_noise(self, dev: str, text: str) -> list[dict[str, Any]]:
        d = self.state["dragon"]
        if d["status"] != "playing":
            return []
        d["noise"] += 1
        self.state["score_history"].append({"action": "dragon_noise"})
        if d["noise"] >= DRAGON_MAX_NOISE:
            d["status"] = "lost"
            return self._dragon_view(dev, "Smok się obudził! Koniec gry.", "dragon_lost")
        return self._dragon_view(dev, text)

    def _tap(self, dev: str, slot: int) -> list[dict[str, Any]]:
        if self.holding.get(dev) is not None:
            return []  # trwa hold: tap nie generuje drugiej akcji
        if self.state["mode"] == MODE_DRAGON:
            return self._dragon_tap(dev, slot)
        self.scene_id += 1
        self.state["round"] += 1
        c = CARDS[slot]
        level = self.state["charge"][str(slot)]
        self.state["score_history"].append({"action": "scan", "slot": slot})
        return [
            self._render(dev, "scan", slot=slot, charge=level),
            self._narrate(dev, f"{c['name']}. Poziom ładowania: {level} procent."),
        ]

    def _hold_start(self, dev: str, slot: int) -> list[dict[str, Any]]:
        if self.holding.get(dev) is not None:
            return []
        self.holding[dev] = slot
        self.scene_id += 1
        if self.state["mode"] == MODE_DRAGON:
            return []  # w grze smoka przytrzymanie liczy się dopiero po puszczeniu
        return [self._render(dev, "charging", slot=slot, charge=self.state["charge"][str(slot)])]

    def _hold_end(self, dev: str, slot: int, duration_ms: int) -> list[dict[str, Any]]:
        if self.holding.get(dev) != slot:
            return []
        self.holding[dev] = None
        self.scene_id += 1
        if self.state["mode"] == MODE_DRAGON:
            return self._dragon_noise(dev, "Za głośno!")
        if duration_ms < MIN_HOLD_MS:
            return [self._render(dev, "idle")]
        key = str(slot)
        gained = (duration_ms // 100) * CHARGE_PER_100MS
        before = self.state["charge"][key]
        after = min(CHARGE_MAX, before + gained)
        self.state["charge"][key] = after
        self.state["round"] += 1
        self.state["score_history"].append({"action": "charge", "slot": slot, "gained": after - before})
        name = CARDS[slot]["name"]
        if after >= CHARGE_MAX:
            self.state["world_flags"][f"charged_{CARDS[slot]['symbol']}"] = True
            text = f"{name} naładowana do pełna!"
            screen = "full"
        else:
            text = f"{name}: {after} procent."
            screen = "charged"
        return [self._render(dev, screen, slot=slot, charge=after), self._narrate(dev, text)]

    # ------------------------------------------------------------- builders
    def _render(self, dev: str, screen: str, **kw: Any) -> dict[str, Any]:
        out = {"to": dev, "type": "render", "screen": screen, "scene_id": self.scene_id}
        if "slot" in kw:
            out["card"] = {"slot": kw["slot"], **CARDS[kw["slot"]]}
        if "charge" in kw:
            out["charge"] = kw["charge"]
        return out

    def _narrate(self, dev: str, text: str) -> dict[str, Any]:
        return {"to": dev, "type": "narrate", "text": text, "scene_id": self.scene_id}

    def _err(self, dev: Any, code: str) -> dict[str, Any]:
        return {"to": dev, "type": "error", "code": code, "scene_id": self.scene_id}
