#!/usr/bin/env python3
"""Copies what the machine pages need from the app's content into
machines_data.json (run after the app's exercises change):

    python3 export_machines.py ../../GymSensei/GymSensei/Resources

For each machine in machines_copy.MACHINES and AUTO_IDS: its names in every language,
the main exercise (the app's poster exercise) with its steps and muscles,
and up to six more exercises done on it, each with its own steps.
"""
import json, sys
from pathlib import Path
from machines_copy import MACHINES, AUTO_IDS

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "../../GymSensei/GymSensei/Resources")
LANGS = ["en", "es", "de", "fr", "uk"]

tax = {e["equipment_id"]: e for e in json.loads((SRC / "equipment_taxonomy.json").read_text())}
exercises = {e["slug"]: e for e in json.loads((SRC / "exercises.json").read_text())}


def names(name, i18n):
    out = {"en": name}
    for code in LANGS[1:]:
        out[code] = (i18n or {}).get(code) or name
    return out


# Generated guides (gen-*) have a picture only when the app uses it as the machine's poster.
PICTURES = {e["poster"] for e in tax.values() if e.get("posterGenerated")}


def picture(slug, fallback=None):
    return slug if not slug.startswith("gen-") or slug in PICTURES else fallback


def exercise(slug):
    e = exercises[slug]
    i18n = e.get("i18n") or {}
    return {
        "slug": slug,
        "poster": picture(slug),
        "name": {"en": e["name"], **{c: (i18n.get(c) or {}).get("name") or e["name"] for c in LANGS[1:]}},
        "steps": {"en": e["instructions"],
                  **{c: (i18n.get(c) or {}).get("instructions") or e["instructions"] for c in LANGS[1:]}},
        "primary": e["primaryMuscles"],
        "secondary": e["secondaryMuscles"],
        "difficulty": e["difficulty"],
        "seconds": e["durationSeconds"],
    }


# The app's poster exercise doesn't show this equipment: use the one that does.
MAIN = {"half_rack": "barbell-squat", "recumbent_bike": "gen-recumbent-bike",
        "medicine_ball": "gen-medicine-ball", "slam_ball": "gen-slam-ball", "ube": "gen-ube"}
# Exercises the app falls back to that belong to a different machine.
DROP = {"ube": {"arc-trainer"}}

data = {}
for mid in [m["id"] for m in MACHINES] + AUTO_IDS:
    eq = tax[mid]
    main = MAIN.get(mid, eq["poster"])
    all_slugs = [x for x in eq["movekit"] + eq["movekit_fallback"]
                 if x in exercises and x not in DROP.get(mid, ())]
    others = [s for s in all_slugs if s != main][:6]
    muscles = []
    for x in all_slugs:
        for mu in exercises[x]["primaryMuscles"]:
            if mu not in muscles: muscles.append(mu)
    data[mid] = {
        "category": eq["category"],
        "muscles": muscles,
        "name": names(eq["name"], eq.get("i18n")),
        "main": dict(exercise(main), poster=picture(main, eq["poster"])),
        "more": [exercise(s) for s in others],
    }

out = Path(__file__).with_name("machines_data.json")
out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
print("wrote", out, len(data), "machines")
