"""Rdzeń gry Etapu 1A. Czysta logika: bez I/O, deterministyczna.

Wejście: komunikaty JSON od urządzeń. Wyjście: lista komunikatów adresowanych
do urządzeń. Każde wejście trafia do logu zdarzeń, z którego można odtworzyć stan.
"""
from __future__ import annotations

import copy
import json
import random
from typing import Any

from . import narrator, adventure

RULES_VERSION = "2B.4"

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
MODES = (MODE, MODE_DRAGON, MODE_FOREST, MODE_ALTAR, MODE_CATALOG, MODE_RPG, MODE_ESCAPE, MODE_EDU, "board")
FULL_MODES = (MODE_CATALOG, MODE_RPG, MODE_ESCAPE, MODE_EDU)  # tryby na 12 kartach
_FULL_START = {  # tryb -> (nazwa funkcji tworzącej stan, nazwa funkcji widoku, zdanie startowe)
    MODE_RPG: ("rpg_new", "rpg_view", "Potwór blokuje drogę. Walcz!"),
    MODE_ESCAPE: ("escape_new", "escape_view", "Zamknięty pokój. Znajdź wyjście."),
    MODE_EDU: ("edu_new", "edu_view", None),
}
_FULL_TAP = {MODE_RPG: "rpg_tap", MODE_ESCAPE: "escape_tap", MODE_EDU: "edu_tap"}


# Etap 2B: Pilot Mistrza Gry. Interwencje trafiają do state["gm"]["history"].
GM_ACTIONS = ("story_line", "reward", "hint", "summon_dragon", "change_weather", "open_passage", "mystery_steps",
              "read_instructions", "restore_energy", "pause", "undo", "set_stat", "set_rate")
WEATHER = ["sunny", "rain", "storm", "fog"]
WEATHER_SAY = {"sunny": "Wychodzi słońce.", "rain": "Zaczyna padać deszcz.",
               "storm": "Nadciąga burza.", "fog": "Opada gęsta mgła."}
RPG_STATS = {"hero_hp": (1, 10), "mana": (0, 5), "monster_hp": (1, 10)}
MODE_HELP = {
    "board": "Klikaj sąsiednie pola. Zdobądź kryształ i dotrzyj do bramy. Gdy goblin stanie obok, użyj Ognia.",
    MODE: "Przyłóż kartę, by ją zeskanować. Przytrzymaj, by ją naładować.",
    MODE_DRAGON: "Smok śpi. Dotknij karty, o której śni. Zła karta albo przytrzymanie robi hałas.",
    MODE_FOREST: "Wykonuj zadania w terenie. Kolor, ruch, światło i cisza dają nagrody.",
    MODE_ALTAR: "Zapamiętaj kolejność kart i powtórz ją.",
    MODE_CATALOG: "Przyłóż dowolną kartę, a usłyszysz jej rolę.",
    MODE_RPG: "Walcz z potworem kartami. Zwój podpowiada.",
    MODE_ESCAPE: "Odkryj kolejność run, a potem otwórz bramę. Zwój podpowiada.",
    MODE_EDU: "Odpowiadaj kartami A, B, C i D. Zwój czyta instrukcję.",
}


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
    def __init__(self, seed: int = 0, session_id: str = "adventure_001", learner: dict[str, Any] | None = None):
        from . import microlearn
        self.seed = seed
        self.initial_learner = copy.deepcopy(learner) if learner else microlearn.new_learner()
        self.rng = random.Random(seed)
        self.nrng = random.Random(seed * 7919 + 13)   # osobny generator: narracja nie zmienia przebiegu gry
        self.scene_id = 0
        self.devices: dict[str, dict[str, Any]] = {}
        self.holding: dict[str, int | None] = {}  # device -> slot w trakcie hold
        self.state: dict[str, Any] = self._fresh_state(session_id)
        self.log: list[dict[str, Any]] = []
        self.now = 0
        self.last_seq: dict[str, int] = {}   # "urządzenie:cid" -> ostatni przyjęty numer (ochrona przed dubletami)
        self.dups: set[int] = set()          # wpisy logu odrzucone jako duplikaty
        self.changed: list[int] = []   # indeksy wpisów logu, które zmieniły stan (cele cofania)
        self.undone: set[int] = set()

    def _fresh_state(self, session_id: str) -> dict[str, Any]:
        prev = getattr(self, "state", None)
        gm = prev["gm"] if prev and "gm" in prev else {
            "paused": False, "weather": "sunny", "rate": 1.0, "rewards": 0, "history": []}
        return {
            "gm": gm,
            "narr_last": {},
            "learner": prev["learner"] if prev and "learner" in prev else copy.deepcopy(self.initial_learner),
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
        if self._is_duplicate(msg):
            self.dups.add(len(self.log) - 1)
            return []
        before = self._fingerprint()
        out = self._dispatch(msg, ts)
        adventure.advance(self, msg, out)
        after = self._fingerprint()
        kind = msg.get("type")
        is_undo = kind == "gm_action" and msg.get("action") == "undo"
        if after != before and kind != "device_hello" and not is_undo:
            self.changed.append(len(self.log) - 1)
        out = self._route_from_gm(msg, out)
        if kind in ("device_hello", "gm_action") or after != before:
            out += [self._gm_state(d) for d, v in self.devices.items() if v["role"] == "gm"]
        for event in out:
            if event.get("type") == "render":
                event["adventure"] = adventure.info(self.state)
                buddy = narrator.summary(self.state["learner"])
                event["buddy"] = {k: buddy[k] for k in ("xp", "level", "next_xp", "level_name", "memories")}
                event["mode"] = self.state["mode"]
                event["rules"] = MODE_HELP[self.state["mode"]]
                if event["screen"] == "charging":
                    event["per_100ms"] = CHARGE_PER_100MS
        if self.state["mode"] in FULL_MODES:
            meta = {str(k): {"symbol": v["symbol"], "name": v["name"], "color": v["color"],
                             "roles": v["roles"]}
                    for k, v in CARD_CATALOG.items()}
            for m in out:
                if m.get("type") == "render":
                    m["catalog_cards"] = meta
        return out

    def _is_duplicate(self, msg: dict[str, Any]) -> bool:
        """Klient numeruje wiadomości (`seq`, `cid` = losowy id strony) i ponawia je przy braku odpowiedzi.
        Powtórzony numer oznacza, że serwer już go przetworzył, więc drugi raz nie działamy."""
        seq, cid = msg.get("seq"), msg.get("cid")
        if msg.get("type") == "device_hello" or not isinstance(cid, str) \
                or not isinstance(seq, int) or isinstance(seq, bool):
            return False
        key = f"{msg.get('device')}:{cid}"
        if seq <= self.last_seq.get(key, -1):
            return True
        self.last_seq[key] = seq
        return False

    # ------------------------------------------------------------ Narrator
    def say(self, key: str, **kw: Any) -> str:
        return narrator.pick(self.nrng, self.state["narr_last"], key, **kw)

    def note(self, event: str, memory: str, xp: int, text: str) -> str:
        """Zapisuje wspomnienie smoka. Dopisuje do `text` informację o awansie, jeśli nastąpił."""
        lvl = narrator.remember(self.state["learner"], self.now, event, memory, xp)
        return f"{text} {self.say('levelup', level=lvl)}" if lvl else text

    def milestone(self, event: str, memory: str, xp: int, text: str) -> str:
        """Ważne wydarzenie: tekst, czasem wspomnienie z przeszłości (przed zapisaniem tego), awans."""
        recall = narrator.pick_memory(self.state["learner"], self.nrng)
        if recall:
            text = f"{text} {self.say('recall', mem=recall)}"
        return self.note(event, memory, xp, text)

    def _fingerprint(self) -> str:
        """Stan bez szumu (odczyty czujników, liczniki czasu, historia GM), do wykrywania zmian."""
        s = {k: v for k, v in self.state.items() if k not in ("sensors", "learner", "narr_last")}
        c = narrator.companion(self.state["learner"])
        s["chapter"] = self.state["learner"].get("chapter", 0)
        s["reviews"] = len(self.state["learner"]["reviews"])
        s["companion"] = [c["xp"], len(c["memories"])]
        gm = dict(s["gm"])
        gm.pop("history", None)
        s["gm"] = gm
        f = s.get("forest")
        if f:
            s["forest"] = {"task": f["task"], "status": f["status"], "armed": f["armed"]}
        return json.dumps(s, sort_keys=True)

    def _consoles(self) -> list[str]:
        return [d for d, v in self.devices.items() if v["role"] != "gm"]

    def _route_from_gm(self, msg: dict[str, Any], out: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """Odpowiedzi na polecenia Pilota MG (zmiana trybu, reset) trafiają do konsol, nie do telefonu."""
        dev = msg.get("device")
        if self.devices.get(dev, {}).get("role") != "gm":
            return out
        res = []
        for m in out:
            if m.get("to") == dev and m.get("type") in ("render", "narrate", "sound"):
                res += [{**m, "to": c} for c in self._consoles()]
            else:
                res.append(m)
        return res

    def snapshot(self) -> dict[str, Any]:
        return {"scene_id": self.scene_id, "state": self.state, "devices": sorted(self.devices)}

    @classmethod
    def replay(cls, log: list[dict[str, Any]], seed: int = 0, learner: dict[str, Any] | None = None) -> "Game":
        g = cls(seed=seed, learner=learner)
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
            role = msg.get("role", "console")
            role = role if isinstance(role, str) else "console"
            if dev in self.devices and self.devices[dev]["role"] == role:
                self.holding[dev] = None
                return [] if role == "gm" else self._resync(dev)   # ponowne połączenie: bez resetu gry
            self.devices[dev] = {"role": role, "since": ts}
            self.holding[dev] = None
            return [] if role == "gm" else self._resync(dev) if self.state["mode"] != MODE or self.state["gm"]["paused"] else self._welcome(dev)
        if dev not in self.devices:
            return [self._err(dev, "unknown_device")]
        if kind == "gm_action":
            return self._gm_action(dev, msg)
        if (self.state["gm"]["paused"] and self.devices[dev]["role"] != "gm"
                and kind in ("board_move", "adventure", "reset", "set_mode", "set_context", "sensor", "sensors", "card_tap", "card_hold_start", "card_hold_end")):
            return []  # pauza: konsole nie wpływają na grę
        if kind == "card_cancel":
            if self.holding.get(dev) is None or self.holding[dev] != msg.get("slot"):
                return []
            self.holding[dev] = None
            return self._resync(dev)
        if kind == "campaign_restart":
            if self.state["learner"].get("chapter") != len(adventure.CHAPTERS) or self.state["gm"]["paused"]:
                return []
            self.state["learner"]["chapter"] = 0
            return adventure.enter(self, dev)
        if kind == "adventure":
            if self.state["gm"]["paused"] or self.state.get("quest") is not None:
                return []
            return adventure.enter(self, dev)
        if kind == "board_move":
            return adventure.move(self, dev, cell=msg.get("cell"))
        if kind == "reset":
            if self.state.get("quest") is not None:
                return adventure.enter(self, dev)
            if self.state["mode"] == "board":
                return self._set_mode(dev, "board", self.state["board"]["size"])
            return self._reset(dev)
        if kind == "set_mode":
            return self._set_mode(dev, msg.get("mode"), msg.get("size", 8))
        if kind == "set_context":
            return self._set_context(dev, msg.get("context"))
        if kind == "sensor":
            return self._sensor(dev, msg.get("sensor"), msg.get("value"))
        if kind == "sensors":
            return self._sensors(dev, msg.get("readings"))
        if kind in ("card_tap", "card_hold_start", "card_hold_end") and self.state["mode"] == MODE_FOREST:
            return []  # w trybie terenowym karty nie mają jeszcze funkcji
        if kind in ("card_tap", "card_hold_start", "card_hold_end"):
            slot = msg.get("slot")
            active = CARD_CATALOG if self.state["mode"] in FULL_MODES else CARDS
            if type(slot) is not int or slot not in active:
                return [self._err(dev, "slot_not_available")]
            if kind == "card_tap":
                return self._tap(dev, slot)
            if kind == "card_hold_start":
                return self._hold_start(dev, slot)
            duration = msg.get("duration_ms")
            if type(duration) is not int or duration < 0:
                self.holding[dev] = None
                return [self._err(dev, "invalid_duration")]
            return self._hold_end(dev, slot, duration)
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

    def _set_mode(self, dev: str, mode: Any, size: int = 8) -> list[dict[str, Any]]:
        if mode not in MODES:
            return [self._err(dev, "unknown_mode")]
        self.state = self._fresh_state(self.state["session_id"])
        self.state["mode"] = mode
        self.holding = {d: None for d in self.devices}
        self.scene_id += 1
        if mode == "board":
            self.state["board"] = adventure.new_board(10 if size == 10 else 8)
            return adventure.view(self, dev, MODE_HELP[mode])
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
        if intro is None:  # quiz: wprowadzeniem jest pierwsze pytanie
            text, lang = mf._edu_say(self.state["edu"])
            if lang:
                return getattr(mf, view)(self, dev, text, lang)
            intro = text
        return getattr(mf, view)(self, dev, f"{prefix} {intro}" if prefix else intro)

    # ------------------------------------------------------------ Pilot MG
    def _say_all(self, text: str, lang: str | None = None) -> list[dict[str, Any]]:
        self.scene_id += 1
        return [self._narrate(d, text, lang) for d in self._consoles()]

    def _view_all(self, text: str) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        for d in self._consoles():
            self.scene_id += 1
            out += self._current_view(d, text)
        return out

    def _current_view(self, d: str, text: str) -> list[dict[str, Any]]:
        m = self.state["mode"]
        if m == "board":
            return adventure.view(self, d, text)
        if m == MODE_DRAGON:
            status = self.state["dragon"]["status"]
            return self._dragon_view(d, text, {"won":"dragon_win", "lost":"dragon_lost"}.get(status,"dragon"))
        if m == MODE_ALTAR:
            a = self.state["altar"]
            screen = "altar_win" if a["status"] == "won" else "altar_input" if a["input"] else "altar_show"
            return self._altar_view(d, text, screen)
        if m == MODE_FOREST:
            return self._forest_view(d, text, "forest_win" if self.state["forest"]["status"]=="won" else "forest")
        if m == MODE_CATALOG:
            return self._catalog_view(d, text)
        if m in _FULL_START:
            return getattr(_mf(), _FULL_START[m][1])(self, d, text)
        return [self._render(d, "idle"), self._narrate(d, text)]

    def _resync(self, dev: str) -> list[dict[str, Any]]:
        """Bieżący ekran bez narracji, dla urządzenia, które wróciło po zerwaniu połączenia."""
        saved = self.scene_id
        if self.state["gm"]["paused"]:
            out = [{"to": dev, "type": "render", "screen": "paused", "scene_id": self.scene_id}]
        else:
            out = [m for m in self._current_view(dev, "") if m["type"] == "render"]
        self.scene_id = saved   # wznowienie nie jest zdarzeniem gry
        return out

    def _sensors(self, dev: str, readings: Any) -> list[dict[str, Any]]:
        """Paczka odczytów w jednym komunikacie (mniej ruchu i wpisów w logu niż osobne `sensor`)."""
        order = ("color", "motion", "light", "sound")
        if not isinstance(readings, dict) or not readings or \
                any(k not in order or not valid_reading(k, v) for k, v in readings.items()):
            return [self._err(dev, "bad_value")]
        out: list[dict[str, Any]] = []
        for k in order:
            if k in readings:
                out += self._sensor(dev, k, readings[k])
        return out

    def _gm_hint(self) -> str:
        st, m = self.state, self.state["mode"]
        if m == MODE_DRAGON and st["dragon"]["status"] == "playing":
            return f"Smok śni o: {CARDS[st['dragon']['goal_slot']]['name']}."
        if m == MODE_ALTAR and st["altar"]["status"] == "playing":
            a = st["altar"]
            return f"Następna karta: {CARDS[a['sequence'][len(a['input'])]]['name']}."
        if m == MODE_ESCAPE and st["escape"]["status"] == "playing":
            e = st["escape"]
            return f"Wskazówka: {CARD_CATALOG[e['steps'][e['idx']]]['roles']['escape']}."
        if m == MODE_RPG and st["rpg"]["status"] == "playing":
            r = st["rpg"]
            best = 2 if r["hero_hp"] <= 4 else 9 if r["mana"] == 0 else 1
            return f"Spróbuj: {CARD_CATALOG[best]['name']}."
        if m == MODE_EDU and st["edu"]["status"] == "playing":
            e = st["edu"]
            return f"Podpowiedź: to odpowiedź {_mf().EDU_LETTERS[e['answer_slot'] - 1]}."
        if m == MODE_FOREST and st["forest"]["status"] == "playing":
            return FOREST_TASKS[st["forest"]["task"]]["say"]
        return "Spróbuj przyłożyć kartę."

    def _gm_action(self, dev: str, msg: dict[str, Any]) -> list[dict[str, Any]]:
        if self.devices[dev]["role"] != "gm":
            return [self._err(dev, "not_gm")]
        a = msg.get("action")
        if a not in GM_ACTIONS:
            return [self._err(dev, "unknown_action")]
        if a == "undo":
            return self._undo(dev)
        gm, st = self.state["gm"], self.state
        out: list[dict[str, Any]]
        if a == "story_line":
            line = msg.get("line")
            if msg.get("scene") != self.scene_id or gm["paused"] or (
                    st["mode"] == MODE_FOREST and st["forest"]["armed"] and st["forest"]["status"] == "playing"):
                return [self._err(dev, "scene_changed")]
            if not isinstance(line, str) or not line.strip() or len(line) > 240:
                return [self._err(dev, "invalid_line")]
            out = self._say_all(line.strip())
        elif a == "reward":
            gm["rewards"] += 1
            out = self._say_all("Mistrz Gry przyznaje nagrodę!")
        elif a == "hint":
            out = self._say_all(self._gm_hint())
        elif a == "summon_dragon":
            st["world_flags"]["dragon_called"] = True
            if st["mode"] == MODE_RPG and not st["rpg"]["companion"]:
                st["rpg"]["companion"] = True
                out = self._view_all("Smok Iskierka przybywa i dołącza do walki!")
            else:
                out = self._say_all("Smok Iskierka przybywa!")
        elif a == "change_weather":
            w = msg.get("weather")
            if w not in WEATHER:
                w = WEATHER[(WEATHER.index(gm["weather"]) + 1) % len(WEATHER)]
            gm["weather"] = st["world_flags"]["weather"] = w
            out = self._say_all(WEATHER_SAY[w])
        elif a == "open_passage":
            st["world_flags"]["passage_open"] = True
            out = self._say_all("Przejście się otwiera.")
        elif a == "mystery_steps":
            out = [{"to": d, "type": "sound", "sound": "footsteps", "scene_id": self.scene_id}
                   for d in self._consoles()]
            out += self._say_all("Słychać tajemnicze kroki.")
        elif a == "read_instructions":
            out = self._say_all(MODE_HELP[st["mode"]])
        elif a == "restore_energy":
            if st["mode"] == MODE_RPG and st["rpg"]["status"] == "playing":
                st["rpg"]["hero_hp"], st["rpg"]["mana"] = 10, RPG_STATS["mana"][1]
                out = self._view_all("Energia wraca do bohatera.")
            elif st["mode"] == MODE_DRAGON and st["dragon"]["status"] == "playing":
                st["dragon"]["noise"] = 0
                out = self._view_all("Smok uspokaja się.")
            else:
                out = self._say_all("Energia wraca.")
        elif a == "pause":
            gm["paused"] = not gm["paused"]
            if gm["paused"]:
                self.holding = dict.fromkeys(self.devices)
                self.scene_id += 1
                out = [{"to": d, "type": "render", "screen": "paused", "scene_id": self.scene_id}
                       for d in self._consoles()] + [self._narrate(d, "Pauza.") for d in self._consoles()]
            else:
                out = self._view_all("Wznawiamy grę.")
        elif a == "set_stat":
            stat, val = msg.get("stat"), msg.get("value")
            if st["mode"] != MODE_RPG or st["rpg"]["status"] != "playing" or stat not in RPG_STATS:
                return [self._err(dev, "bad_stat")]
            lo, hi = RPG_STATS[stat]
            if not _num(val, lo, hi) or int(val) != val:
                return [self._err(dev, "bad_stat")]
            st["rpg"][stat] = int(val)
            out = self._view_all("Mistrz Gry zmienia statystyki.")
        else:  # set_rate
            rate = msg.get("rate")
            if not _num(rate, 0.5, 1.5):
                return [self._err(dev, "bad_rate")]
            gm["rate"] = float(rate)
            out = []
        gm["history"].append({"ts": self.now, "action": a, "mode": st["mode"]})
        del gm["history"][:-200]
        return out

    def _undo(self, dev: str) -> list[dict[str, Any]]:
        """Cofa ostatnią akcję przez odtworzenie logu bez niej (rdzeń jest deterministyczny)."""
        if not self.changed:
            return [self._err(dev, "nothing_to_undo")]
        idx = self.changed.pop()
        self.undone.add(idx)
        undone_msg = self.log[idx]["msg"]
        old_history = self.state["gm"]["history"]
        g = Game(seed=self.seed, session_id=self.state["session_id"], learner=self.initial_learner)
        for i, e in enumerate(self.log):
            m = e["msg"]
            if i in self.undone or i in self.dups or (m.get("type") == "gm_action" and m.get("action") == "undo"):
                continue
            g.handle(m, e["ts"])
        self.state, self.rng, self.nrng, self.holding = g.state, g.rng, g.nrng, dict.fromkeys(self.devices)
        what = undone_msg.get("action") or undone_msg.get("mode") or undone_msg.get("slot") or ""
        self.state["gm"]["history"] = old_history + [
            {"ts": self.now, "action": "undo", "undid": f"{undone_msg.get('type')} {what}".strip(),
             "mode": self.state["mode"]}]
        return self._view_all("Cofnięto ostatnią akcję.")

    def _gm_state(self, dev: str) -> dict[str, Any]:
        st, m = self.state, self.state["mode"]
        rows: list[list[str]] = []
        if m == MODE_RPG:
            r = st["rpg"]
            rows = [["Bohater HP", f"{r['hero_hp']}/10"], ["Mana", f"{r['mana']}/5"],
                    ["Potwór HP", f"{r['monster_hp']}/10"], ["Tura", str(r["turn"])]]
        elif m == MODE_EDU:
            e = st["edu"]
            rows = [["Pytanie", f"{e['q'] + 1}/{len(e['queue'])}"], ["Punkty", str(e["score"])], ["Smok", str(e["dragon_xp"])]]
        elif m == MODE_ESCAPE:
            e = st["escape"]
            rows = [["Krok", f"{e['idx']}/{len(e['steps'])}"], ["Błędy run", str(e["mistakes"])],
                    ["Wskazówki", str(e["hints"])]]
        elif m == MODE_DRAGON:
            d = st["dragon"]
            rows = [["Postęp", f"{d['progress']}/{DRAGON_GOAL}"], ["Hałas", f"{d['noise']}/{DRAGON_MAX_NOISE}"]]
        elif m == MODE_ALTAR:
            a = st["altar"]
            rows = [["Runda", f"{a['round']}/{ALTAR_ROUNDS}"], ["Błędy", str(a["mistakes"])]]
        elif m == MODE_FOREST:
            rows = [["Zadanie", f"{min(st['forest']['task'] + 1, len(FOREST_TASKS))}/{len(FOREST_TASKS)}"]]
        elif m == MODE_CATALOG:
            rows = [["Kontekst", CONTEXTS[st["catalog"]["context"]]]]
        else:
            rows = [["Runda", str(st["round"])]]
        return {"scene": self.scene_id, "adventure": adventure.info(st), "board": copy.deepcopy(st["board"]), "to": dev, "type": "gm_state", "mode": m, "modes": list(MODES),
                "paused": st["gm"]["paused"], "weather": st["gm"]["weather"], "rate": st["gm"]["rate"],
                "rewards": st["gm"]["rewards"], "round": st["round"], "summary": rows,
                "inventory": list(st["inventory"]), "world_flags": dict(st["world_flags"]),
                "devices": [{"id": d, "role": v["role"]} for d, v in sorted(self.devices.items())],
                "history": st["gm"]["history"][-30:], "can_undo": bool(self.changed),
                "rpg": dict(st["rpg"]) if m == MODE_RPG else None,
                "edu": self._edu_stats(), "companion": narrator.summary(st["learner"])}

    def _edu_stats(self) -> dict[str, Any]:
        from . import microlearn as ml
        learner = self.state["learner"]
        return ml.stats(learner, ml.load_deck(learner["deck"]), self.now)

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
            text = self.say("altar_miss")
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
            return self._altar_view(dev, self.milestone("altar_win", "ułożyliśmy runy na ołtarzu", 4, self.say("altar_win")), "altar_win")
        a["round"] += 1
        a["sequence"].append(self.rng.choice(sorted(CARDS)))
        a["input"] = []
        a["round_mistakes"] = 0
        return self._altar_view(dev, self.say("altar_round", n=a["round"]))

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
            text = self.milestone("forest_win", "zebraliśmy wszystkie skarby lasu", 5,
                                  f"{self.say('forest_task', reward=task['reward_name'])} {self.say('forest_win')}")
            return self._forest_view(dev, text, "forest_win", 100)
        nxt = FOREST_TASKS[f["task"]]
        text = self.note("forest_task", f"znaleźliśmy: {task['reward_name']}", 2,
                         f"{self.say('forest_task', reward=task['reward_name'])} {nxt['say']}")
        return self._forest_view(dev, text)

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
            return self._dragon_noise(dev, self.say("dragon_wrong"))
        d["progress"] += 1
        self.state["score_history"].append({"action": "dragon_ok", "slot": slot})
        if d["progress"] >= DRAGON_GOAL:
            d["status"] = "won"
            return self._dragon_view(dev, self.milestone("dragon_win", "uśpiliśmy smoka bez hałasu", 3, self.say("dragon_win")), "dragon_win")
        d["goal_slot"] = self.rng.choice(sorted(CARDS))
        return self._dragon_view(dev, self.say("dragon_ok", name=CARDS[d["goal_slot"]]["name"]))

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
        if self.state["mode"] == "board":
            return adventure.move(self, dev, slot=slot)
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
        if self.state["mode"] in (MODE_DRAGON, MODE_ALTAR, "board") + FULL_MODES:
            return []  # w grze smoka przytrzymanie liczy się dopiero po puszczeniu
        return [self._render(dev, "charging", slot=slot, charge=self.state["charge"][str(slot)])]

    def _hold_end(self, dev: str, slot: int, duration_ms: int) -> list[dict[str, Any]]:
        if self.holding.get(dev) != slot:
            return []
        self.holding[dev] = None
        self.scene_id += 1
        if self.state["mode"] == MODE_DRAGON:
            return self._dragon_noise(dev, self.say("dragon_loud"))
        if self.state["mode"] in (MODE_ALTAR, "board") + FULL_MODES:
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
        if self.state["gm"]["rate"] != 1.0:
            out["rate"] = self.state["gm"]["rate"]
        return out

    def _err(self, dev: Any, code: str) -> dict[str, Any]:
        return {"to": dev, "type": "error", "code": code, "scene_id": self.scene_id}
