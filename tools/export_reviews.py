"""Eksport powtórek do wskazanej skali ocen. Skala jest wymagana, bo trzeba ją uzgodnić z bazą MikroNauki.

Użycie: python3 -m tools.export_reviews --scale sm2_0_5|anki_1_4 [data/profile.json]
"""
from __future__ import annotations

import argparse
import json

from server import microlearn as ml


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--scale", required=True, choices=sorted(ml.SCALES))
    ap.add_argument("profile", nargs="?", default="data/profile.json")
    a = ap.parse_args()
    learner = json.load(open(a.profile, encoding="utf-8"))
    print(json.dumps(ml.export_reviews(learner, a.scale), ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
