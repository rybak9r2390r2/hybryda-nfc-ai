"""MikroNauka: fiszki, harmonogram powtórek i profil ucznia. Czyste funkcje, bez I/O poza wczytaniem talii.

Profil ("learner") jest zwykłym słownikiem w stanie gry, więc powtórka sesji jest deterministyczna.
Do profilu trafiają wyłącznie powtórki, które się faktycznie odbyły (próba odpowiedzi).
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

DECK_DIR = Path(__file__).resolve().parent.parent / "data" / "decks"
DEFAULT_DECK = "basics_en_pl"
DAY_MS = 86_400_000
RELEARN_MS = 10 * 60 * 1000     # słówko z oceną < 3 wraca po 10 minutach
FAST_MS = 5000                  # poprawna odpowiedź szybsza niż to = ocena 5
MAX_REVIEWS = 2000
HARD_THRESHOLD = 0.5

_cache: dict[str, dict[str, Any]] = {}


def load_deck(deck_id: str) -> dict[str, Any]:
    if deck_id not in _cache:
        _cache[deck_id] = json.loads((DECK_DIR / f"{deck_id}.json").read_text(encoding="utf-8"))
    return _cache[deck_id]


def deck_card(deck: dict[str, Any], cid: str) -> dict[str, Any]:
    return next(c for c in deck["cards"] if c["id"] == cid)


def new_learner(deck_id: str = DEFAULT_DECK) -> dict[str, Any]:
    return {"deck": deck_id, "cards": {}, "reviews": []}


def _new_card() -> dict[str, Any]:
    return {"reps": 0, "ease": 2.5, "interval": 0, "due": 0, "seen": 0, "correct": 0, "wrong": 0,
            "hints": 0, "avg_ms": 0}


def difficulty(c: dict[str, Any] | None) -> float:
    """0 = łatwe, 1 = trudne. Słówko jeszcze nieoglądane ma wartość neutralną 0,5."""
    if not c or c["seen"] == 0:
        return 0.5
    tries = c["correct"] + c["wrong"]
    wrong_rate = c["wrong"] / tries if tries else 0.0
    ease_part = 1 - (c["ease"] - 1.3) / (2.5 - 1.3)
    return round(min(1.0, max(0.0, 0.6 * ease_part + 0.4 * wrong_rate)), 3)


def is_hard(learner: dict[str, Any], cid: str) -> bool:
    c = learner["cards"].get(cid)
    return bool(c) and c["seen"] > 0 and difficulty(c) >= HARD_THRESHOLD


def grade_for(wrong: int, hinted: bool, ms: int, correct: bool) -> int:
    """Ocena 0-5 (jak w SM-2). Tylko dla rzeczywiście wykonanej próby."""
    if not correct:
        return 1
    if wrong >= 2:
        return 2
    if wrong == 1 or hinted:
        return 3
    return 5 if ms <= FAST_MS else 4


def record_review(learner: dict[str, Any], cid: str, ts: int, grade: int, attempts: int,
                  hints: int, ms: int, solved: bool = True, mode: str = "edu_quiz") -> None:
    c = learner["cards"].setdefault(cid, _new_card())
    c["seen"] += 1
    c["hints"] += hints
    if solved:
        c["correct"] += 1
    c["wrong"] += attempts - 1 if solved else attempts
    c["avg_ms"] = ms if c["seen"] == 1 else int((c["avg_ms"] * (c["seen"] - 1) + ms) / c["seen"])
    if grade < 3:
        c["reps"], c["interval"], c["due"] = 0, 0, ts + RELEARN_MS
    else:
        c["reps"] += 1
        c["interval"] = 1 if c["reps"] == 1 else 3 if c["reps"] == 2 else round(c["interval"] * c["ease"])
        c["due"] = ts + c["interval"] * DAY_MS
    q = 5 - grade
    c["ease"] = round(max(1.3, c["ease"] + 0.1 - q * (0.08 + q * 0.02)), 3)
    learner["reviews"].append({"card": cid, "ts": ts, "grade": grade, "attempts": attempts,
                               "hints": hints, "ms": ms, "solved": solved, "mode": mode})
    del learner["reviews"][:-MAX_REVIEWS]


def pick_queue(learner: dict[str, Any], deck: dict[str, Any], ts: int, rng, n: int = 5) -> list[str]:
    """Najpierw zaległe (trudniejsze wcześniej), potem nowe, na końcu najbliższe w terminie."""
    ids = sorted(c["id"] for c in deck["cards"])
    cards = learner["cards"]
    due = [i for i in ids if i in cards and cards[i]["due"] <= ts]
    due.sort(key=lambda i: (-difficulty(cards[i]), cards[i]["due"], i))
    fresh = [i for i in ids if i not in cards]
    queue = due[:n]
    if len(queue) < n and fresh:
        queue += rng.sample(fresh, min(n - len(queue), len(fresh)))
    if len(queue) < n:
        later = sorted((i for i in ids if i in cards and i not in queue), key=lambda i: (cards[i]["due"], i))
        queue += later[: n - len(queue)]
    return queue


def stats(learner: dict[str, Any], deck: dict[str, Any], ts: int) -> dict[str, Any]:
    cards = learner["cards"]
    tries = sum(c["correct"] + c["wrong"] for c in cards.values())
    ok = sum(c["correct"] for c in cards.values())
    hard = sorted((i for i in cards if cards[i]["seen"]), key=lambda i: -difficulty(cards[i]))[:3]
    return {"deck": deck["name"], "total": len(deck["cards"]), "new": len(deck["cards"]) - len(cards),
            "due": sum(1 for c in cards.values() if c["due"] <= ts),
            "accuracy": round(100 * ok / tries) if tries else None,
            "hard": [{"card": i, "difficulty": difficulty(cards[i])} for i in hard],
            "reviews": len(learner["reviews"]), "recent": learner["reviews"][-5:]}


# Skale ocen. Nie wiadomo jeszcze, której używa baza MikroNauki: eksport wymaga jawnego wyboru.
SCALES = {
    "sm2_0_5": lambda g: g,
    "anki_1_4": lambda g: 1 if g <= 1 else 2 if g <= 3 else 3 if g == 4 else 4,
}


def export_reviews(learner: dict[str, Any], scale: str) -> list[dict[str, Any]]:
    if scale not in SCALES:
        raise ValueError(f"nieznana skala {scale!r}, dostępne: {sorted(SCALES)}")
    conv = SCALES[scale]
    return [{"card": r["card"], "ts": r["ts"], "grade": conv(r["grade"]), "scale": scale,
             "attempts": r["attempts"], "hints": r["hints"], "response_ms": r["ms"], "solved": r["solved"]}
            for r in learner["reviews"]]
