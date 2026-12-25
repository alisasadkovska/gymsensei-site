# Builds the web app's content and strings from the iOS project.
import json, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)  # _webapp
# The iOS project sits next to the site repo: ~/Documents/GymSensei
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "..", "..", "GymSensei", "GymSensei")
OUT = os.path.join(ROOT, "public", "data")
LANGS = ["en", "de", "es", "fr", "uk"]

eq = json.load(open(f"{SRC}/Resources/equipment_taxonomy.json"))
ex = {e["slug"]: e for e in json.load(open(f"{SRC}/Resources/exercises.json"))}

# Equipment: drop movekit entries that don't exist.
for e in eq:
    e["movekit"] = [s for s in e["movekit"] if s in ex]
    e["movekit_fallback"] = [s for s in e["movekit_fallback"] if s in ex]
json.dump(eq, open(f"{OUT}/equipment.json", "w"), ensure_ascii=False, separators=(",", ":"))

# Rules the plan generator and timed sets share with the iOS app, read from the
# Swift sources so the two never differ.
def swift_set(path, name):
    src = open(f"{SRC}/{path}").read()
    m = re.search(rf"let {name}: Set<String> = \[(.*?)\n    \]", src, re.S)
    assert m, f"{name} not found in {path}"
    return sorted(re.findall(r'"([^"]+)"', re.sub(r"//.*", "", m.group(1))))
T, P = "Models/ExerciseTiming.swift", "Services/PlanService.swift"
rules = {"cardio": swift_set(T, "cardioSlugs"), "hold": swift_set(T, "holdSlugs"), "interval": swift_set(T, "intervalSlugs"),
         "loaded": swift_set(T, "loaded"), "ownersOnly": swift_set(P, "ownersOnly"), "manualOnly": swift_set(P, "manualOnly")}
json.dump(rules, open(os.path.join(ROOT, "src", "app-rules.json"), "w"), indent=1)

# Every exercise: the workout picker lists them all, like the iOS app.
used = set(ex)
for lang in LANGS:
    out = {}
    for s in sorted(used):
        x = ex[s]; loc = (x.get("i18n") or {}).get(lang) or {}
        out[s] = {"n": loc.get("name") or x["name"], "p": x["primaryMuscles"], "s": x["secondaryMuscles"],
                  "d": x["difficulty"], "i": loc.get("instructions") or x["instructions"]}
    json.dump(out, open(f"{OUT}/exercises.{lang}.json", "w"), ensure_ascii=False, separators=(",", ":"))

# Strings from Localizable.xcstrings, converted to {0}/{1} placeholders.
cat = json.load(open(f"{SRC}/Resources/Localizable.xcstrings"))["strings"]
KEEP = re.compile(r"^(tab|result|common|detail|library|favorites|consent|network|scan|scanhistory|account|category|difficulty|muscle|bodypart|workout|plans|plan|history|progress|session|unit|paywall|gym|goal|photoplan|ask)\.")
def conv(v):
    n = [0]
    def rep(m):
        if m.group(1): return "{%d}" % (int(m.group(1)) - 1)
        i = n[0]; n[0] += 1; return "{%d}" % i
    return re.sub(r"%(?:(\d+)\$)?[0-9.]*(?:lld|ld|d|@|f)", rep, v)
strings = {l: {} for l in LANGS}
for k, v in cat.items():
    if not KEEP.match(k): continue
    locs = v.get("localizations", {})
    for l in LANGS:
        su = locs.get(l, {}).get("stringUnit") or locs.get("en", {}).get("stringUnit")
        if su and su.get("value"): strings[l][k] = conv(su["value"])
web = json.load(open(os.path.join(HERE, "web_strings.json")))
for k, per in web.items():
    for l in LANGS: strings[l][k] = per.get(l) or per["en"]
for l in LANGS:
    json.dump(strings[l], open(f"{OUT}/strings.{l}.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("equipment", len(eq), "exercises", len(used), "strings", {l: len(strings[l]) for l in LANGS})
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(f"{OUT}/{f}"))
