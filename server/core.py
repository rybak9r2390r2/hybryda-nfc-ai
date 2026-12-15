"""Rdzeń gry Etapu 1A. Czysta logika: bez I/O, deterministyczna.

Wejście: komunikaty JSON od urządzeń. Wyjście: lista komunikatów adresowanych
do urządzeń. Każde wejście trafia do logu zdarzeń, z którego można odtworzyć stan.
"""
from __future__ import annotations

import random
from typing import Any

RULES_VERSION = "2A.1"

# Sloty 1-4 (Etap 1A). Pozostałe sloty dojdą w Etapie 2A.
CARDS = {
    1: {"symbol": "fire", "name": "Ogień", "color": "#e53935"},
    2: {"symbol": "water", "name": "Woda", "color": "#1e88e5"},
    3: {"symbol": "nature", "name": "Natura", "color": "#43a047"},
    4: {"symbol": "wind", "name": "Wiatr", "color": "#90a4ae"},
}

MODE = "scan_and_charge"
MODE_DRAGON = "dragon"
MODE_FOREST = "forest_quest"
MODE_ALTAR = "altar"
MODE_CATALOG = "catalog"
MODE_RPG = "rpg_battle"
MODE_ESCAPE = "escape"
MODE_EDU = "edu_quiz"
MODES = (MODE, MODE_DRAGON, MODE_FOREST, MODE_ALTAR, MODE_CATALOG, MODE_RPG, MODE_ESCAPE, MODE_EDU)
FULL_MODES = (MODE_CATALOG, MODE_RPG, MODE_ESCAPE, MODE_EDU)  # tryby na 12 kartach
_FULL_START = {  # tryb -> (nazwa funkcji tworzącej stan, nazwa funkcji widoku, zdanie startowe)
    MODE_RPG: ("rpg_new", "rpg_view", "Potwór blokuje drogę. Walcz!"),
    MODE_ESCAPE: ("escape_new", "escape_view", "Zamknięty pokój. Znajdź wyjście."),
    MODE_EDU: ("edu_new", "edu_view", None),
}
_FULL_TAP = {MODE_RPG: "rpg_tap", MODE_ESCAPE: "escape_tap", MODE_EDU: "edu_tap"}


def _mf():
    from . import modes_full  # import odroczony: modes_full importuje ten moduł
    return modes_full

# Etap 2A: pełny katalog 12 kart uniwersalnych (tabela z wizji, pkt 4).
# Role: rpg / edu / field (teren) / escape. Kolory są propozycją do zatwierdzenia.
CONTEXTS = {"rpg": "RPG", "edu": "Edukacja", "field": "Teren", "escape": "Escape room"}
_ROWS = [
    (1, "fire", "Ogień", "#e53935", "Zaklęcie", "A", "Czerwony", "Runa I"),
    (2, "water", "Woda", "#1e88e5", "Leczenie", "B", "Niebieski", "Runa II"),
    (3, "nature", "Natura", "#43a047", "Regeneracja", "C", "Zielony", "Runa III"),
    (4, "wind", "Wiatr", "#90a4ae", "Unik", "D", "Ruch", "Runa IV"),
    (5, "shield", "Tarcza", "#8d6e63", "Obrona", "Podpowiedź", "Bezruch", "Ochrona"),
    (6, "energy", "Energia", "#fdd835", "Przyspieszenie", "Bonus", "Ładowanie", "Zasilanie"),
    (7, "moon", "Księżyc", "#5c6bc0", "Skradanie", "Powtórka", "Cień", "Noc"),
    (8, "sun", "Słońce", "#ffb300", "Światło", "Odsłuch", "Jasność", "Dzień"),
    (9, "crystal", "Kryształ", "#26c6da", "Mana", "Nagroda", "Kolor", "Artefakt"),
    (10, "key", "Klucz", "#bdbdbd", "Otwarcie", "Kolejny etap", "Poszukiwanie", "Klucz"),
    (11, "dragon", "Smok", "#8e24aa", "Towarzysz", "Nauka smoka", "Misja", "Strażnik"),
    (12, "scroll", "Zwój", "#d7ccc8", "Pomoc", "Instrukcja", "Mapa", "Wskazówka"),
]
CARD_CATALOG = {
    r[0]: {"symbol": r[1], "name": r[2], "color": r[3],
           "roles": {"rpg": r[4], "edu": r[5], "field": r[6], "escape": r[7]}}
    for r in _ROWS
}

# "Ołtarz czterech żywiołów": zapamiętaj i powtórz kolejność kart.
# Runda r ma r+1 kart. Brak przegranej: po błędzie kolejność pokazuje się ponownie,
# a po każdym trzecim błędzie w rundzie narrator podpowiada ją słowami.
ALTAR_ROUNDS = 5
ALTAR_HINT_AFTER = 3

# "Strażnicy lasu": zadania terenowe z symulowanymi czujnikami.
# Warunek musi być spełniony nieprzerwanie przez hold_ms (liczone ze znaczników czasu).
SILENT_GRACE_MS = 4000  # czas na dokończenie wypowiedzi, zanim mikrofon zacznie liczyć ciszę
FOREST_TASKS = [
    {"id": "color", "sensor": "color", "hold_ms": 1000, "reward": "crystal_nature",
     "reward_name": "Kryształ natury", "label": "Znajdź zielony liść", "silent": False,
     "say": "Znajdź zielony liść i pokaż go czujnikowi koloru."},
    {"id": "motion", "sensor": "motion", "hold_ms": 3000, "reward": "crystal_balance",
     "reward_name": "Kryształ równowagi", "label": "Trzymaj nieruchomo", "silent": False,
     "say": "Trzymaj konsolę nieruchomo."},
    {"id": "light", "sensor": "light", "hold_ms": 1500, "reward": "spell_shadow",
     "reward_name": "Zaklęcie cienia", "label": "Znajdź cień", "silent": False,
     "say": "Znajdź zacienione miejsce."},
    {"id": "sound", "sensor": "sound", "hold_ms": 3000, "reward": "skill_stealth",
     "reward_name": "Umiejętność skradania", "label": "Cisza...", "silent": True,
     "say": "Zachowaj ciszę."},
]


def _num(v: Any, lo: float, hi: float) -> bool:
    return isinstance(v, (int, float)) and not isinstance(v, bool) and lo <= v <= hi


def valid_reading(sensor: Any, value: Any) -> bool:
    if sensor == "color":
        return (isinstance(value, dict) and set(value) == {"r", "g", "b"}
                and all(_num(value[k], 0, 255) for k in "rgb"))
    if sensor in ("motion", "light", "sound"):
        return _num(value, 0, 100)
    return False


def condition_met(sensor: str, value: Any) -> bool:
    if sensor == "color":
        r, g, b = value["r"], value["g"], value["b"]
        return g > 80 and g > 1.3 * max(r, b)
    if sensor == "motion":
        return value <= 15   # 0 = nieruchomo, 100 = mocne potrząsanie
    if sensor == "light":
        return value <= 20   # 0 = ciemno
    return value <= 10       # sound: 0 = cisza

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
        self.now = 0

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
        self.now = ts
        out = self._dispatch(msg, ts)
        if self.state["mode"] in FULL_MODES:
            meta = {str(k): {"symbol": v["symbol"], "name": v["name"], "color": v["color"]}
                    for k, v in CARD_CATALOG.items()}
            for m in out:
                if m.get("type") == "render":
                    m["catalog_cards"] = meta
        return out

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
        if kind == "set_context":
            return self._set_context(dev, msg.get("context"))
        if kind == "sensor":
            return self._sensor(dev, msg.get("sensor"), msg.get("value"))
        if kind in ("card_tap", "card_hold_start", "card_hold_end") and self.state["mode"] == MODE_FOREST:
            return []  # w trybie terenowym karty nie mają jeszcze funkcji
        if kind in ("card_tap", "card_hold_start", "card_hold_end"):
            slot = msg.get("slot")
            active = CARD_CATALOG if self.state["mode"] in FULL_MODES else CARDS
            if slot not in active:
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
        if mode in _FULL_START:
            self.state["mode"] = mode
            return self._start_full(dev, mode, "Zaczynamy od nowa.")
        if mode == MODE_CATALOG:
            self.state["mode"] = MODE_CATALOG
            self.state["catalog"] = {"context": "rpg"}
            return self._catalog_view(dev, "Zaczynamy od nowa. Przyłóż kartę.")
        if mode == MODE_ALTAR:
            self.state["mode"] = MODE_ALTAR
            self._altar_new()
            return self._altar_view(dev, "Zaczynamy od nowa. Zapamiętaj kolejność.")
        if mode == MODE_FOREST:
            self.state["mode"] = MODE_FOREST
            self._forest_new()
            return self._forest_view(dev, "Zaczynamy od nowa. " + FOREST_TASKS[0]["say"])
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
        if mode in _FULL_START:
            return self._start_full(dev, mode, None)
        if mode == MODE_CATALOG:
            self.state["catalog"] = {"context": "rpg"}
            return self._catalog_view(dev, "Katalog dwunastu kart. Przyłóż kartę.")
        if mode == MODE_ALTAR:
            self._altar_new()
            return self._altar_view(dev, "Ołtarz żywiołów budzi się. Zapamiętaj kolejność.")
        if mode == MODE_FOREST:
            self._forest_new()
            return self._forest_view(dev, "Strażnik lasu potrzebuje pomocy. " + FOREST_TASKS[0]["say"])
        return [self._render(dev, "idle"), self._narrate(dev, "Przyłóż kartę do czytnika.")]

    def _start_full(self, dev: str, mode: str, prefix: str | None) -> list[dict[str, Any]]:
        mf = _mf()
        new, view, intro = _FULL_START[mode]
        getattr(mf, new)(self)
        if intro is None:  # quiz: wprowadzenie to samo pierwsze pytanie
            intro = mf._edu_prompt(self.state["edu"])
        return getattr(mf, view)(self, dev, f"{prefix} {intro}" if prefix else intro)

    # ------------------------------------------------------- Katalog 12 kart
    def _set_context(self, dev: str, context: Any) -> list[dict[str, Any]]:
        if self.state["mode"] != MODE_CATALOG:
            return []
        if context not in CONTEXTS:
            return [self._err(dev, "unknown_context")]
        self.state["catalog"]["context"] = context
        return self._catalog_view(dev, f"Kontekst: {CONTEXTS[context]}.")

    def _catalog_view(self, dev: str, text: str, slot: int | None = None) -> list[dict[str, Any]]:
        ctx = self.state["catalog"]["context"]
        self.scene_id += 1
        out = {"to": dev, "type": "render", "screen": "catalog", "scene_id": self.scene_id,
               "context": ctx, "context_name": CONTEXTS[ctx]}
        if slot is not None:
            c = CARD_CATALOG[slot]
            out["card"] = {"slot": slot, "symbol": c["symbol"], "name": c["name"], "color": c["color"]}
            out["role"] = c["roles"][ctx]
        return [out, self._narrate(dev, text)]

    def _catalog_tap(self, dev: str, slot: int) -> list[dict[str, Any]]:
        ctx = self.state["catalog"]["context"]
        c = CARD_CATALOG[slot]
        self.state["round"] += 1
        self.state["score_history"].append({"action": "catalog_scan", "slot": slot, "context": ctx})
        return self._catalog_view(dev, f"{c['name']}. {c['roles'][ctx]}.", slot)

    # ------------------------------------------------------ Ołtarz żywiołów
    def _altar_new(self) -> None:
        seq = [self.rng.choice(sorted(CARDS)) for _ in range(2)]
        self.state["altar"] = {"round": 1, "sequence": seq, "input": [], "mistakes": 0,
                               "round_mistakes": 0, "status": "playing"}

    def _altar_view(self, dev: str, text: str | None, screen: str = "altar_show") -> list[dict[str, Any]]:
        a = self.state["altar"]
        if text is not None:
            self.scene_id += 1
        out = {"to": dev, "type": "render", "screen": screen, "scene_id": self.scene_id,
               "round": a["round"], "rounds": ALTAR_ROUNDS, "length": len(a["sequence"]),
               "entered": len(a["input"]), "mistakes": a["mistakes"],
               "cards": {str(k): v for k, v in CARDS.items()}}
        if screen == "altar_show":
            out["sequence"] = list(a["sequence"])
        msgs = [out]
        if text is not None:
            msgs.append(self._narrate(dev, text))
        return msgs

    def _altar_tap(self, dev: str, slot: int) -> list[dict[str, Any]]:
        a = self.state["altar"]
        if a["status"] != "playing":
            self._altar_new()
            return self._altar_view(dev, "Nowa gra. Zapamiętaj kolejność.")
        if slot != a["sequence"][len(a["input"])]:
            a["mistakes"] += 1
            a["round_mistakes"] += 1
            a["input"] = []
            self.state["score_history"].append({"action": "altar_miss", "slot": slot})
            text = "Spróbuj jeszcze raz."
            if a["round_mistakes"] % ALTAR_HINT_AFTER == 0:
                names = ", ".join(CARDS[x]["name"] for x in a["sequence"])
                text = f"Podpowiedź: {names}."
            return self._altar_view(dev, text)
        a["input"].append(slot)
        if len(a["input"]) < len(a["sequence"]):
            return self._altar_view(dev, None, "altar_input")
        self.state["round"] += 1
        self.state["score_history"].append({"action": "altar_round", "round": a["round"]})
        if a["round"] >= ALTAR_ROUNDS:
            a["status"] = "won"
            self.state["world_flags"]["altar_complete"] = True
            return self._altar_view(dev, "Ołtarz rozbłysnął! Pokonałeś wszystkie rundy.", "altar_win")
        a["round"] += 1
        a["sequence"].append(self.rng.choice(sorted(CARDS)))
        a["input"] = []
        a["round_mistakes"] = 0
        return self._altar_view(dev, f"Dobrze! Runda {a['round']}. Zapamiętaj nową kolejność.")

    # --------------------------------------------------------- Strażnicy lasu
    def _forest_new(self) -> None:
        self.state["forest"] = {"task": 0, "since": None, "start": self.now,
                                "bucket": 0, "armed": False, "status": "playing"}
        self.state["sensors"] = {}

    def _forest_view(self, dev: str, text: str | None = None, screen: str = "forest",
                     progress: int = 0) -> list[dict[str, Any]]:
        f = self.state["forest"]
        task = FOREST_TASKS[min(f["task"], len(FOREST_TASKS) - 1)]
        muted = task["silent"] and f["armed"] and f["status"] == "playing"
        if text is not None:
            self.scene_id += 1
        out = {"to": dev, "type": "render", "screen": screen, "scene_id": self.scene_id,
               "label": task["label"], "sensor": task["sensor"], "task_no": min(f["task"] + 1, len(FOREST_TASKS)),
               "task_total": len(FOREST_TASKS), "progress": progress, "muted": muted,
               "inventory": list(self.state["inventory"])}
        msgs = [out]
        if text is not None and not muted:
            msgs.append(self._narrate(dev, text))
        return msgs

    def _sensor(self, dev: str, sensor: Any, value: Any) -> list[dict[str, Any]]:
        if self.state["mode"] != MODE_FOREST:
            return []
        if not valid_reading(sensor, value):
            return [self._err(dev, "bad_value")]
        f = self.state["forest"]
        if f["status"] != "playing":
            return []
        self.state["sensors"][sensor] = value
        task = FOREST_TASKS[f["task"]]
        if sensor != task["sensor"]:
            return []
        if task["silent"] and not f["armed"]:
            if self.now - f["start"] < SILENT_GRACE_MS:
                return []
            f["armed"] = True  # od teraz narrator milczy, a mikrofon liczy ciszę
            f["since"] = None
            return self._forest_view(dev)
        if not condition_met(sensor, value):
            f["since"] = None
            if f["bucket"] != 0:
                f["bucket"] = 0
                return self._forest_view(dev)
            return []
        if f["since"] is None:
            f["since"] = self.now
        elapsed = self.now - f["since"]
        if elapsed >= task["hold_ms"]:
            return self._forest_complete(dev, task)
        progress = elapsed * 100 // task["hold_ms"]
        if progress // 25 != f["bucket"]:
            f["bucket"] = progress // 25
            return self._forest_view(dev, progress=progress)
        return []

    def _forest_complete(self, dev: str, task: dict[str, Any]) -> list[dict[str, Any]]:
        f = self.state["forest"]
        if task["reward"] not in self.state["inventory"]:
            self.state["inventory"].append(task["reward"])
        self.state["score_history"].append({"action": "forest_task", "task": task["id"]})
        self.state["round"] += 1
        f.update(task=f["task"] + 1, since=None, bucket=0, armed=False, start=self.now)
        if f["task"] >= len(FOREST_TASKS):
            f["status"] = "won"
            self.state["world_flags"]["forest_complete"] = True
            return self._forest_view(dev, f"Zdobyto: {task['reward_name']}. Wszystkie skarby lasu zebrane!",
                                     "forest_win", 100)
        nxt = FOREST_TASKS[f["task"]]
        return self._forest_view(dev, f"Zdobyto: {task['reward_name']}. {nxt['say']}")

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
        if self.state["mode"] == MODE_ALTAR:
            return self._altar_tap(dev, slot)
        if self.state["mode"] == MODE_CATALOG:
            return self._catalog_tap(dev, slot)
        if self.state["mode"] in _FULL_TAP:
            return getattr(_mf(), _FULL_TAP[self.state["mode"]])(self, dev, slot)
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
        if self.state["mode"] in (MODE_DRAGON, MODE_ALTAR) + FULL_MODES:
            return []  # w grze smoka przytrzymanie liczy się dopiero po puszczeniu
        return [self._render(dev, "charging", slot=slot, charge=self.state["charge"][str(slot)])]

    def _hold_end(self, dev: str, slot: int, duration_ms: int) -> list[dict[str, Any]]:
        if self.holding.get(dev) != slot:
            return []
        self.holding[dev] = None
        self.scene_id += 1
        if self.state["mode"] == MODE_DRAGON:
            return self._dragon_noise(dev, "Za głośno!")
        if self.state["mode"] in (MODE_ALTAR,) + FULL_MODES:
            return []  # przytrzymanie nie ma znaczenia w tym trybie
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

    def _narrate(self, dev: str, text: str, lang: str | None = None) -> dict[str, Any]:
        out = {"to": dev, "type": "narrate", "text": text, "scene_id": self.scene_id}
        if lang:
            out["lang"] = lang
        return out

    def _err(self, dev: Any, code: str) -> dict[str, Any]:
        return {"to": dev, "type": "error", "code": code, "scene_id": self.scene_id}
