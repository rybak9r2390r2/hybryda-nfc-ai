"""Tryby Etapu 2A na pełnym zestawie 12 kart: walka RPG, escape room, quiz edukacyjny.

Funkcje przyjmują obiekt gry `g` (server.core.Game) i zwracają listy komunikatów.
Losowość pochodzi wyłącznie z g.rng, więc powtórka z logu jest deterministyczna.
"""
from __future__ import annotations

from typing import Any

from .core import CARD_CATALOG


def _out(g, dev: str, screen: str, text: str | None, lang: str | None = None, **fields: Any):
    if text is not None:
        g.scene_id += 1
    msgs = [{"to": dev, "type": "render", "screen": screen, "scene_id": g.scene_id, **fields}]
    if text is not None:
        msgs.append(g._narrate(dev, text, lang))
    return msgs


def _name(slot: int) -> str:
    return CARD_CATALOG[slot]["name"]


# ============================================================ Walka RPG
RPG_MAX_HP = 10
RPG_MAX_MANA = 5
RPG_MONSTER_HP = 10
RPG_MAX_SHIELD = 6


def rpg_new(g) -> None:
    g.state["rpg"] = {
        "hero_hp": RPG_MAX_HP, "mana": 3, "shield": 0, "dodge": False, "stealth": False,
        "haste": False, "regen": 0, "open": False, "companion": False, "blind": False,
        "monster_hp": RPG_MONSTER_HP, "turn": 0, "status": "playing",
    }


def rpg_view(g, dev: str, text: str | None):
    r = g.state["rpg"]
    flags = [n for n, on in (("Unik", r["dodge"]), ("Skradanie", r["stealth"]), ("Przyspieszenie", r["haste"]),
                             ("Otwarcie", r["open"]), ("Smok", r["companion"]), ("Oślepiony", r["blind"]),
                             ("Regeneracja", r["regen"] > 0)) if on]
    screen = {"won": "rpg_win", "lost": "rpg_lost"}.get(r["status"], "rpg")
    return _out(g, dev, screen, text, hero_hp=r["hero_hp"], hero_max=RPG_MAX_HP, mana=r["mana"],
                max_mana=RPG_MAX_MANA, shield=r["shield"], monster_hp=r["monster_hp"],
                monster_max=RPG_MONSTER_HP, flags=flags, turn=r["turn"])


def _rpg_hit(r: dict, base: int) -> int:
    dmg = base
    if r["open"]:
        dmg += 3
        r["open"] = False
    if r["stealth"]:
        dmg *= 2          # atak z ukrycia kończy skradanie
        r["stealth"] = False
    r["monster_hp"] = max(0, r["monster_hp"] - dmg)
    return dmg


def rpg_tap(g, dev: str, slot: int):
    r = g.state["rpg"]
    if r["status"] != "playing":
        rpg_new(g)
        return rpg_view(g, dev, "Nowa walka. Potwór czeka.")
    say: list[str] = []
    skip_monster = False
    summoned = False
    if slot == 1:
        if r["mana"] < 1:
            return rpg_view(g, dev, "Brak many. Użyj Kryształu.")
        r["mana"] -= 1
        say.append(f"Ogień zadaje {_rpg_hit(r, 4)}.")
    elif slot == 2:
        before = r["hero_hp"]
        r["hero_hp"] = min(RPG_MAX_HP, r["hero_hp"] + 3)
        say.append(f"Leczenie: plus {r['hero_hp'] - before}.")
    elif slot == 3:
        r["hero_hp"] = min(RPG_MAX_HP, r["hero_hp"] + 1)
        r["regen"] = 3
        say.append("Regeneracja na trzy tury.")
    elif slot == 4:
        r["dodge"] = True
        say.append("Unik przygotowany.")
    elif slot == 5:
        r["shield"] = min(RPG_MAX_SHIELD, r["shield"] + 3)
        say.append("Tarcza podniesiona.")
    elif slot == 6:
        r["haste"] = True
        skip_monster = True
        say.append("Przyspieszenie. Potwór nie reaguje.")
    elif slot == 7:
        r["stealth"] = True
        say.append("Skradasz się.")
    elif slot == 8:
        say.append(f"Światło zadaje {_rpg_hit(r, 2)} i oślepia.")
        r["blind"] = True
    elif slot == 9:
        r["mana"] = min(RPG_MAX_MANA, r["mana"] + 2)
        say.append("Mana plus dwa.")
    elif slot == 10:
        r["open"] = True
        say.append("Pancerz potwora otwarty.")
    elif slot == 11:
        if r["companion"]:
            return rpg_view(g, dev, "Smok już jest z tobą.")
        r["companion"] = True
        summoned = True
        say.append("Smok dołącza do walki.")
    else:  # 12: pomoc, nie zużywa tury
        best = 2 if r["hero_hp"] <= 4 else 9 if r["mana"] == 0 else 1
        return rpg_view(g, dev, f"Podpowiedź: spróbuj {_name(best)}.")

    if r["haste"] and slot != 6:
        skip_monster = True
        r["haste"] = False
    if r["companion"] and not summoned:
        r["monster_hp"] = max(0, r["monster_hp"] - 1)
        say.append("Smok gryzie: jeden.")
    g.state["round"] += 1
    r["turn"] += 1
    g.state["score_history"].append({"action": "rpg_card", "slot": slot})
    if r["monster_hp"] <= 0:
        r["status"] = "won"
        g.state["world_flags"]["rpg_victory"] = True
        say.append("Potwór pokonany!")
        return rpg_view(g, dev, " ".join(say))
    if r["regen"] > 0:
        r["regen"] -= 1
        r["hero_hp"] = min(RPG_MAX_HP, r["hero_hp"] + 1)
    if skip_monster:
        say.append("Potwór traci turę.")
    else:
        dmg = g.rng.choice([2, 3, 3, 4])
        if r["dodge"]:
            r["dodge"] = False
            say.append("Unik! Potwór pudłuje.")
        elif r["stealth"]:
            r["stealth"] = False
            say.append("Potwór cię nie widzi.")
        else:
            if r["blind"]:
                dmg //= 2
                r["blind"] = False
            absorbed = min(r["shield"], dmg)
            r["shield"] -= absorbed
            r["hero_hp"] = max(0, r["hero_hp"] - (dmg - absorbed))
            say.append(f"Potwór uderza za {dmg - absorbed}.")
        if r["hero_hp"] <= 0:
            r["status"] = "lost"
            say.append("Padłeś. Dotknij kartę, by spróbować ponownie.")
    return rpg_view(g, dev, " ".join(say))


# ========================================================== Escape room
ESCAPE_TAIL = [6, 7, 8, 9, 5, 10]   # Zasilanie, Noc, Dzień, Artefakt, Ochrona, Klucz
ESCAPE_RUNES = 4


def escape_new(g) -> None:
    runes = [1, 2, 3, 4]
    g.rng.shuffle(runes)
    g.state["escape"] = {"steps": runes + ESCAPE_TAIL, "idx": 0, "mistakes": 0, "hints": 0,
                         "status": "playing"}


def escape_view(g, dev: str, text: str | None):
    e = g.state["escape"]
    total = len(e["steps"])
    stage = "Runy" if e["idx"] < ESCAPE_RUNES else "Brama"
    screen = "escape_win" if e["status"] == "won" else "escape"
    return _out(g, dev, screen, text, stage=stage, step=e["idx"], total=total, runes=ESCAPE_RUNES,
                mistakes=e["mistakes"], hints=e["hints"], inventory=list(g.state["inventory"]))


def escape_tap(g, dev: str, slot: int):
    e = g.state["escape"]
    if e["status"] != "playing":
        g.state["inventory"] = []
        escape_new(g)
        return escape_view(g, dev, "Nowy pokój. Znajdź wyjście.")
    role = CARD_CATALOG[slot]["roles"]["escape"]
    if slot == 12:
        e["hints"] += 1
        nxt = e["steps"][e["idx"]]
        return escape_view(g, dev, f"Wskazówka: {CARD_CATALOG[nxt]['roles']['escape']}.")
    if slot == e["steps"][e["idx"]]:
        e["idx"] += 1
        g.state["round"] += 1
        g.state["score_history"].append({"action": "escape_step", "slot": slot})
        if slot == 9:
            g.state["inventory"].append("artifact")
        if e["idx"] >= len(e["steps"]):
            e["status"] = "won"
            g.state["world_flags"]["escape_complete"] = True
            return escape_view(g, dev, f"{role}. Drzwi się otwierają. Uciekłeś!")
        return escape_view(g, dev, f"{role}. Coś się zmieniło.")
    if e["idx"] < ESCAPE_RUNES:
        e["mistakes"] += 1
        e["idx"] = 0
        g.state["score_history"].append({"action": "escape_miss", "slot": slot})
        return escape_view(g, dev, "Runy gasną. Zacznij od nowa.")
    if slot == 11:
        return escape_view(g, dev, "Strażnik czuwa i patrzy na ciebie.")
    return escape_view(g, dev, "Nic się nie dzieje.")


# ============================================================ Quiz edukacyjny
# Talia robocza. Docelowo karty będą pochodzić z MikroNauki.
EDU_WORDS = [("bridge", "most"), ("river", "rzeka"), ("forest", "las"), ("dragon", "smok"),
             ("key", "klucz"), ("castle", "zamek"), ("moon", "księżyc"), ("sword", "miecz")]
EDU_QUESTIONS = 5
EDU_LETTERS = "ABCD"
EDU_HELP = ("Dotknij A, B, C lub D, żeby odpowiedzieć. Tarcza podpowiada, Energia daje podwójne punkty, "
            "Księżyc powtarza pytanie, Słońce czyta słowo, Klucz przechodzi dalej.")


def _edu_question(g) -> None:
    e = g.state["edu"]
    word, correct = EDU_WORDS[e["order"][e["q"]]]
    others = [pl for en, pl in EDU_WORDS if pl != correct]
    options = g.rng.sample(others, 3) + [correct]
    g.rng.shuffle(options)
    e.update(word=word, options=options, answer_slot=options.index(correct) + 1, answered=False,
             wrong=0, hinted=False, eliminated=[], taught=False)


def edu_new(g) -> None:
    order = g.rng.sample(range(len(EDU_WORDS)), EDU_QUESTIONS)
    g.state["edu"] = {"order": order, "q": 0, "score": 0, "dragon_xp": 0, "bonus": False, "status": "playing"}
    _edu_question(g)


def _edu_prompt(e: dict) -> str:
    opts = ". ".join(f"{EDU_LETTERS[i]}: {o}" for i, o in enumerate(e["options"]) if i + 1 not in e["eliminated"])
    return f"Co znaczy {e['word']}? {opts}."


def edu_view(g, dev: str, text: str | None, lang: str | None = None):
    e = g.state["edu"]
    screen = "edu_done" if e["status"] == "done" else "edu"
    opts = [{"letter": EDU_LETTERS[i], "text": o, "eliminated": (i + 1) in e["eliminated"]}
            for i, o in enumerate(e["options"])]
    f: dict[str, Any] = dict(word=e["word"], options=opts, q_no=min(e["q"] + 1, EDU_QUESTIONS),
                             q_total=EDU_QUESTIONS, score=e["score"], dragon_xp=e["dragon_xp"],
                             bonus=e["bonus"], answered=e["answered"])
    if e["answered"]:
        f["correct_slot"] = e["answer_slot"]
    return _out(g, dev, screen, text, lang, **f)


def _edu_eliminate(g, e: dict) -> bool:
    cands = [s for s in range(1, 5) if s != e["answer_slot"] and s not in e["eliminated"]]
    if len(cands) <= 1:      # zawsze zostają co najmniej dwie opcje
        return False
    e["eliminated"].append(g.rng.choice(cands))
    return True


def edu_tap(g, dev: str, slot: int):
    e = g.state["edu"]
    if e["status"] != "playing":
        edu_new(g)
        return edu_view(g, dev, "Nowa runda. " + _edu_prompt(g.state["edu"]))
    if slot <= 4:
        if e["answered"]:
            return edu_view(g, dev, "Już odpowiedziałeś. Dotknij Klucz, żeby iść dalej.")
        if slot in e["eliminated"]:
            return edu_view(g, dev, "Ta odpowiedź jest już odrzucona.")
        if slot == e["answer_slot"]:
            pts = max(1, 3 - e["wrong"] - (1 if e["hinted"] else 0))
            if e["bonus"]:
                pts *= 2
                e["bonus"] = False
            e["score"] += pts
            e["answered"] = True
            g.state["round"] += 1
            g.state["score_history"].append({"action": "edu_correct", "word": e["word"], "points": pts})
            return edu_view(g, dev, f"Dobrze! Plus {pts}.")
        e["wrong"] += 1
        g.state["score_history"].append({"action": "edu_wrong", "word": e["word"]})
        extra = ""
        if e["wrong"] == 2 and _edu_eliminate(g, e):
            extra = " Jedna odpowiedź odpada."
        return edu_view(g, dev, "Spróbuj jeszcze raz." + extra)
    if slot == 5:   # Podpowiedź
        if e["answered"]:
            return edu_view(g, dev, "Już odpowiedziałeś.")
        e["hinted"] = True
        ok = _edu_eliminate(g, e)
        return edu_view(g, dev, "Jedna odpowiedź odpada." if ok else "Zostały dwie odpowiedzi, wybierz.")
    if slot == 6:   # Bonus
        e["bonus"] = True
        return edu_view(g, dev, "Następna poprawna odpowiedź da podwójnie.")
    if slot == 7:   # Powtórka
        return edu_view(g, dev, _edu_prompt(e))
    if slot == 8:   # Odsłuch
        return edu_view(g, dev, e["word"], lang="en-US")
    if slot == 9:   # Nagroda
        return edu_view(g, dev, f"Masz {e['score']} punktów. Smok zdobył {e['dragon_xp']}.")
    if slot == 10:  # Kolejny etap
        e["q"] += 1
        if e["q"] >= EDU_QUESTIONS:
            e["status"] = "done"
            e["q"] = EDU_QUESTIONS - 1
            g.state["world_flags"]["edu_complete"] = True
            return edu_view(g, dev, f"Koniec rundy. Zdobyłeś {e['score']} punktów.")
        _edu_question(g)
        return edu_view(g, dev, _edu_prompt(e))
    if slot == 11:  # Nauka smoka
        if not e["answered"]:
            return edu_view(g, dev, "Najpierw odpowiedz na pytanie.")
        if e["taught"]:
            return edu_view(g, dev, "Smok już to umie.")
        e["taught"] = True
        e["dragon_xp"] += 1
        pl = e["options"][e["answer_slot"] - 1]
        return edu_view(g, dev, f"Uczysz smoka: {e['word']} to {pl}.")
    return edu_view(g, dev, EDU_HELP)    # 12: Instrukcja
