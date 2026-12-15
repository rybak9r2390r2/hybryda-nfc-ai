"""Odtwarza zapisaną sesję i wypisuje wynik. Użycie: python3 -m tools.replay logs/session-....jsonl"""
from __future__ import annotations

import json
import sys

from server.core import Game


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    lines = [json.loads(x) for x in open(sys.argv[1], encoding="utf-8") if x.strip()]
    header = lines[0]["header"]
    g = Game.replay(lines[1:], seed=header["seed"], learner=header["learner"])
    st = g.state
    print(f"reguły (log): {header['rules_version']}, odtworzono {len(lines) - 1} zdarzeń")
    print(f"tryb: {st['mode']}, runda: {st['round']}, powtórek w profilu: {len(st['learner']['reviews'])}")
    print("historia interwencji:", [h["action"] for h in st["gm"]["history"]])
    return 0


if __name__ == "__main__":
    sys.exit(main())
