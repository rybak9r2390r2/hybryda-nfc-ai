"""Narrator: warianty wypowiedzi, towarzysz Iskierka (poziomy i pamięć) oraz kontekst dla przyszłej AI.

Moduł jest czysty i deterministyczny: losowość pochodzi z osobnego generatora gry (nie zakłóca reguł),
a wszystko, co się zmienia, leży w stanie gry (powtórka z logu daje te same wypowiedzi).
Model AI można podłączyć później w jednym miejscu (Game.say), korzystając z `narration_context`.
"""
from __future__ import annotations

from typing import Any

# Warianty. Pierwsza wersja zawsze zawiera kluczowe informacje, kolejne tylko zmieniają styl.
TEMPLATES: dict[str, list[str]] = {
    "dragon_ok": ["Cicho. Smok śni o: {name}.", "Ciii. Teraz smok marzy o: {name}.",
                  "Smok porusza się przez sen. Chce: {name}."],
    "dragon_wrong": ["To nie to, czego chce smok!", "Smok burczy przez sen. To nie ta karta!",
                     "Uważaj, smok się wierci!"],
    "dragon_loud": ["Za głośno!", "Smok otwiera jedno oko. Ciszej!", "Tupnąłeś! Smok chrapie niespokojnie."],
    "dragon_win": ["Smok uśmiecha się przez sen. Wygrałeś!", "Smok śpi głęboko, a ty zdobywasz jego zaufanie. Wygrałeś!"],
    "altar_round": ["Dobrze! Runda {n}. Zapamiętaj nową kolejność.", "Ołtarz błyska. Runda {n}. Patrz uważnie.",
                    "Świetnie! Teraz runda {n}."],
    "altar_miss": ["Spróbuj jeszcze raz.", "Ołtarz gaśnie. Spróbuj ponownie.", "Prawie! Jeszcze raz."],
    "altar_win": ["Ołtarz rozbłysnął! Pokonałeś wszystkie rundy.", "Wszystkie cztery żywioły płoną! Wygrałeś."],
    "rpg_hit": ["Potwór uderza za {n}.", "Potwór drapie cię za {n}.", "Dostajesz cios za {n}."],
    "rpg_win": ["Potwór pokonany!", "Potwór pada na ziemię. Zwycięstwo!"],
    "escape_step": ["{role}. Coś się zmieniło.", "{role}. W pokoju coś zaskrzypiało.", "{role}. Jesteś bliżej wyjścia."],
    "escape_win": ["{role}. Drzwi się otwierają. Uciekłeś!", "{role}. Światło wpada do pokoju. Jesteś wolny!"],
    "edu_correct": ["Dobrze! Plus {pts}.", "Tak jest! Plus {pts}.", "Brawo! Plus {pts}."],
    "edu_retry": ["Spróbuj jeszcze raz.", "Prawie. Jeszcze raz.", "To nie to. Spróbuj ponownie."],
    "edu_done": ["Koniec rundy. Zdobyłeś {score} punktów.", "Runda skończona. Masz {score} punktów."],
    "forest_task": ["Zdobyto: {reward}.", "Udało się! Zdobyto: {reward}.", "Las ci sprzyja. Zdobyto: {reward}."],
    "forest_win": ["Wszystkie skarby lasu zebrane!", "Strażnik lasu dziękuje. Masz wszystkie skarby!"],
    "recall": ["Pamiętasz, jak {mem}?", "Iskierka pamięta, jak {mem}.", "To jak wtedy, gdy {mem}."],
    "levelup": ["Iskierka rośnie! Teraz to: {level}.", "Iskierka urosła i jest już: {level}!"],
}

# Poziomy towarzysza (tabela z wizji, pkt 3): próg doświadczenia, nazwa, odblokowana funkcja.
LEVELS = [
    (0, "Jajko", "Reagowanie na dotyk"),
    (5, "Mały smok", "Nauka pierwszych słów"),
    (12, "Smok odkrywca", "Poszukiwanie kolorów"),
    (22, "Smok pomocnik", "Podpowiedzi"),
    (35, "Smok podróżnik", "Misje terenowe"),
    (50, "Smok strażnik", "Wsparcie drużyny"),
    (70, "Smok żywiołów", "Łączenie zaklęć"),
    (95, "Smok mędrzec", "Zagadki edukacyjne"),
    (125, "Smok legendarny", "Specjalne przygody"),
    (160, "Pradawny smok", "Własna kampania"),
]
MAX_MEMORIES = 30
RECALL_CHANCE = 0.7


def pick(nrng, last: dict[str, int], key: str, **kw: Any) -> str:
    """Wybiera wariant, nigdy ten sam dwa razy z rzędu dla danego klucza."""
    variants = TEMPLATES[key]
    idxs = [i for i in range(len(variants)) if i != last.get(key, -1)] or [0]
    i = nrng.choice(idxs)
    last[key] = i
    return variants[i].format(**kw)


def companion(learner: dict[str, Any]) -> dict[str, Any]:
    return learner.setdefault("companion", {"name": "Iskierka", "xp": 0, "memories": []})


def level_of(xp: int) -> int:
    return max(i for i, (need, _, _) in enumerate(LEVELS) if xp >= need) + 1


def remember(learner: dict[str, Any], ts: int, event: str, text: str, xp: int) -> str | None:
    """Zapisuje wspomnienie i doświadczenie. Zwraca nazwę nowego poziomu, jeśli smok urósł."""
    c = companion(learner)
    before = level_of(c["xp"])
    c["xp"] += xp
    c["memories"].append({"ts": ts, "event": event, "text": text})
    del c["memories"][:-MAX_MEMORIES]
    after = level_of(c["xp"])
    return LEVELS[after - 1][1] if after > before else None


def pick_memory(learner: dict[str, Any], nrng) -> str | None:
    mems = companion(learner)["memories"]
    if not mems or nrng.random() >= RECALL_CHANCE:
        return None
    return nrng.choice(mems)["text"]


def summary(learner: dict[str, Any]) -> dict[str, Any]:
    c = companion(learner.copy())
    lvl = level_of(c["xp"])
    nxt = LEVELS[lvl][0] if lvl < len(LEVELS) else None
    return {"name": c["name"], "level": lvl, "level_name": LEVELS[lvl - 1][1], "unlocked": LEVELS[lvl - 1][2],
            "xp": c["xp"], "next_xp": nxt, "memories": [m["text"] for m in c["memories"][-5:]]}


def narration_context(state: dict[str, Any]) -> dict[str, Any]:
    """Dane, które dostałby model AI przy generowaniu wypowiedzi. Celowo bez wartości tajnych
    (poprawne odpowiedzi quizu, kolejność run, cele smoka), żeby model nie mógł ich zdradzić."""
    return {
        "mode": state["mode"], "round": state["round"], "weather": state["gm"]["weather"],
        "companion": summary(state["learner"]),
        "inventory": list(state["inventory"]),
        "flags": {k: v for k, v in state["world_flags"].items() if isinstance(v, (bool, str, int))},
        "recent_actions": [a["action"] for a in state["score_history"][-5:]],
    }
