"""Machine pages: /machines/ and /machines/<slug> in every language.

Called from build.py. Hand-written copy: machines_copy.py.
App content (names, steps, muscles): machines_data.json, made by export_machines.py.
"""
import json
from pathlib import Path
import re
import web_app
from machines_copy import (MACHINES, MUSCLES, NAMES, UI, AUTO_IDS, CATEGORY_LABEL,
                           CATEGORY_PHRASE, AUTO_INTRO, AND, LOWER_IN_TEXT, FILTER_UI, FILTER_MUSCLES)

MEDIA = "https://pub-3447d4dd2f624b1b9edc3070fd781b52.r2.dev"
DATA = json.loads(Path(__file__).with_name("machines_data.json").read_text())
UPDATED = "2026-12-23"
LANG_CODES = ["en", "de", "es", "fr", "uk"]
CATEGORY_ORDER = ["machine_pin", "machine_plate", "cable", "free_weights", "benches_racks",
                  "bodyweight_station", "cardio", "functional"]


def _plain(name):
    """'Iso-Lateral Row (plate-loaded)' -> 'Iso-Lateral Row'."""
    return re.sub(r"\s*\([^)]*\)", "", name).strip()


def _slugify(name):
    return re.sub(r"[^a-z0-9]+", "-", _plain(name).lower()).strip("-")


def _muscle_text(raw, code):
    names = [MUSCLES[m][code] if m in MUSCLES else m for m in raw[:3]]
    if code in LOWER_IN_TEXT:
        names = names[:1] + [n[:1].lower() + n[1:] for n in names[1:]]
    if len(names) <= 1:
        return "".join(names)
    return ", ".join(names[:-1]) + f" {AND[code]} " + names[-1]


def _catalog():
    """Hand-written machines first, then the rest from the app's data."""
    items = []
    for m in MACHINES:
        items.append(dict(m, names=NAMES[m["slug"]], category=DATA[m["id"]]["category"]))
    taken = {m["slug"] for m in items}
    for mid in AUTO_IDS:
        d = DATA[mid]
        slug = _slugify(d["name"]["en"])
        if slug in taken:
            slug = mid.replace("_", "-")
        taken.add(slug)
        names = {c: _plain(d["name"][c]) for c in LANG_CODES}
        intro = {c: AUTO_INTRO[c].format(name=names[c], phrase=CATEGORY_PHRASE[d["category"]][c],
                                          muscles=_muscle_text(d["muscles"] or d["main"]["primary"], c))
                 for c in LANG_CODES}
        items.append(dict(id=mid, slug=slug, names=names, intro=intro, category=d["category"], similar=[]))
    # Auto pages: the next three in the same category as similar machines.
    for item in items:
        if item["similar"]:
            continue
        group = [x for x in items if x["category"] == item["category"]]
        i = group.index(item)
        item["similar"] = [group[(i + k) % len(group)]["slug"] for k in (1, 2, 3)
                           if group[(i + k) % len(group)] is not item][:3]
    return items


CATALOG = _catalog()
BY_SLUG = {m["slug"]: m for m in CATALOG}

CSS = """
    /* Machine pages */
    .crumbs { font-size: .9rem; color: var(--text-2); margin: 4px 0 18px; }
    .crumbs ol { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; }
    .crumbs li + li::before { content: "›"; margin-right: 6px; opacity: .6; }
    .crumbs a { color: var(--text-2); text-decoration: none; }
    .crumbs a:hover { color: var(--text); }
    .m-hero { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; align-items: center; padding: 8px 0 40px; }
    .m-hero h1 { font-size: clamp(2rem, 5vw, 3.2rem); margin-bottom: 16px; overflow-wrap: anywhere; hyphens: auto; }
    .m-hero .lead { font-size: 1.1rem; margin-bottom: 20px; }
    .media { position: relative; border-radius: 22px; overflow: hidden; border: 1px solid var(--stroke); background: var(--surface); aspect-ratio: 16 / 9; }
    .media video, .media img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 10px; padding: 0; list-style: none; }
    .chips li { padding: 6px 12px; border-radius: 999px; font-size: .9rem; background: var(--surface); border: 1px solid var(--stroke); }
    .chips.primary li { background: color-mix(in srgb, var(--accent) 15%, transparent); border-color: transparent; color: var(--accent); font-weight: 700; }
    .label { font: 700 .78rem var(--rounded); letter-spacing: .05em; text-transform: uppercase; color: var(--text-2); margin: 14px 0 8px; }
    .m-sec { padding: 28px 0; }
    .m-sec h2 { font-size: clamp(1.5rem, 3.6vw, 2rem); text-align: left; margin-bottom: 16px; }
    .how { counter-reset: s; list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; max-width: 760px; }
    .how li { counter-increment: s; display: grid; grid-template-columns: 34px 1fr; gap: 12px; align-items: start;
      background: var(--surface); border: 1px solid var(--stroke); border-radius: var(--radius); padding: 14px 16px; }
    .how li::before { content: counter(s); width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center;
      font: 800 .95rem var(--rounded); color: #fff; background: var(--accent); }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 12px; }
    .mcard { display: block; text-decoration: none; background: var(--surface); border: 1px solid var(--stroke); border-radius: var(--radius); overflow: hidden; transition: transform .15s ease, border-color .15s ease; }
    .mcard:hover { transform: translateY(-2px); border-color: var(--accent); }
    .mcard img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; background: var(--surface-high); }
    .mcard div { padding: 12px 14px 14px; }
    .mcard h3 { margin: 0 0 2px; font-size: 1.05rem; font-weight: 700; }
    .mcard p { margin: 0; color: var(--text-2); font-size: .88rem; }
    .m-cta { margin-top: 24px; }
    .m-cta .btn { max-width: 100%; justify-content: center; text-align: center; }
    .disclaimer { color: var(--text-2); font-size: .85rem; margin: 18px 0 0; }
    /* Search and filters (machines index) */
    .finder { padding: 4px 0 8px; margin-bottom: 4px; }
    .finder-search { position: relative; }
    .finder-search svg { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); width: 18px; height: 18px; color: var(--text-2); pointer-events: none; }
    .finder input[type=search] { width: 100%; font: 16px var(--sans); color: var(--text); background: var(--surface);
      border: 1px solid var(--stroke); border-radius: 14px; padding: 13px 14px 13px 42px; outline: none; -webkit-appearance: none; }
    .finder input[type=search]:focus { border-color: var(--accent); }
    .chiprow { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 10px 0 0; -webkit-overflow-scrolling: touch;
      /* Fade at the right edge: there's more to scroll. */
      -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent); mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent); }
    .chiprow > :last-child { margin-right: 24px; }
    .chiprow::-webkit-scrollbar { display: none; }
    .chiprow .lbl { flex: none; align-self: center; font: 700 .75rem var(--rounded); letter-spacing: .05em; text-transform: uppercase; color: var(--text-2); }
    .chiprow button { flex: none; font: 600 .9rem var(--sans); color: var(--text); background: var(--surface); border: 1px solid var(--stroke);
      border-radius: 999px; padding: 8px 14px; min-height: 38px; cursor: pointer; }
    .chiprow button[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: #fff; }
    .finder-meta { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-top: 10px; font-size: .9rem; color: var(--text-2); min-height: 28px; }
    .finder-meta button { background: none; border: 0; color: var(--accent); font: 600 .9rem var(--sans); cursor: pointer; padding: 4px 0; }
    .finder-empty { text-align: center; color: var(--text-2); padding: 40px 0; }
    [hidden] { display: none !important; }
    @media (max-width: 860px) {
      .m-hero { grid-template-columns: 1fr; gap: 20px; padding-bottom: 24px; }
      .m-hero .media { order: -1; }
    }
    @media (max-width: 520px) {
      .cards { grid-template-columns: 1fr 1fr; gap: 10px; }
      .mcard div { padding: 10px 11px 12px; }
      .mcard h3 { font-size: .95rem; }
      .nav-links { gap: 14px; }
      .cta { padding: 36px 18px; }
    }
  </style>"""

PAGE = """<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

  {web_script}
  <title>{title}</title>
  <meta name="description" content="{description}">
  <link rel="canonical" href="{url}">
  <script>(function(){{var p=location.pathname,n=p.replace(/\\/index\\.html$/,"/").replace(/\\.html$/,"");if(n!==p)history.replaceState(null,"",n+location.search+location.hash)}})();</script>
{alternates}
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#0A0A0B" media="(prefers-color-scheme: dark)">
  <meta name="theme-color" content="#F4F4F6" media="(prefers-color-scheme: light)">
  <meta name="color-scheme" content="dark light">
  <meta name="apple-itunes-app" content="app-id=6793186992">

  <meta property="og:type" content="{og_type}">
  <meta property="og:site_name" content="GymSensei">
  <meta property="og:locale" content="{og_locale}">
{og_alternates}
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{description}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{description}">
  <meta name="twitter:image" content="{image}">

  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preconnect" href="{media}" crossorigin>

  <script type="application/ld+json">
{jsonld}
  </script>

  {style}
</head>
<body>
  <header class="wrap">
    <nav>
      <a class="brand" href="{home}">
        <picture>
          <source srcset="/assets/mark-light.png" media="(prefers-color-scheme: light)">
          <img src="/assets/mark-dark.png" alt="" width="32" height="32">
        </picture>
        GymSensei
      </a>
      <div class="nav-links">
        <a href="{machines}">{nav}</a>
        <a class="hide-sm" href="{home}support">{nav_support}</a>
        <details class="lang">
          <summary aria-label="{lang_label}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>
            {code_upper}
          </summary>
          <ul>
{lang_menu}
          </ul>
        </details>
      </div>
    </nav>
  </header>

  <main class="wrap">
{body}
  </main>

  <footer>
    <div class="wrap">
      <div>
        <a href="{app}">App Store</a>
        <a href="{web_url}">{web_nav}</a>
        <a href="{machines}">{nav}</a>
        <a href="{home}support">{f_support}</a>
        <a href="{home}privacy">{f_privacy}</a>
        <a href="mailto:alisasadkovska@gmail.com">{f_contact}</a>
      </div>
      <div>© 2026 GymSensei · {made}</div>
    </div>
  </footer>
</body>
</html>
"""


def make(ctx):
    """ctx: dict with STYLE, T, LANGS, BASE, APP, esc, path from build.py."""
    T, LANGS, BASE, APP, esc, path = (ctx[k] for k in ("T", "LANGS", "BASE", "APP", "esc", "path"))
    style = ctx["STYLE"].replace("\n  </style>", CSS, 1)

    def page_path(code, slug=None):
        return f"{path(code)}machines/" + (slug or "")

    def page_url(code, slug=None):
        return BASE + page_path(code, slug)

    def app_link(code, slug):
        return f"{APP}?pt=&ct=web_{slug or 'machines'}_{code}"

    def name(slug, code):
        return BY_SLUG[slug]["names"][code]

    def muscles(code, ms):
        return [MUSCLES[m][code] if m in MUSCLES else m for m in ms]

    def shell(code, slug, title, description, image, og_type, jsonld, body):
        t = T[code]
        alt = "\n".join(f'  <link rel="alternate" hreflang="{c}" href="{page_url(c, slug)}">' for c in LANGS)
        alt += f'\n  <link rel="alternate" hreflang="x-default" href="{page_url("en", slug)}">'
        og_alt = "\n".join(f'  <meta property="og:locale:alternate" content="{T[c]["og_locale"]}">' for c in LANGS if c != code)
        menu = "\n".join(
            f'            <li><a href="{page_path(c, slug)}" hreflang="{c}" lang="{c}"'
            + (' aria-current="page"' if c == code else "") + f'>{esc(T[c]["lang_name"])}</a></li>'
            for c in LANGS)
        ld = json.dumps(jsonld, ensure_ascii=False, indent=2)
        return PAGE.format(
            lang=code, title=esc(title), description=esc(description), url=page_url(code, slug),
            alternates=alt, og_alternates=og_alt, og_locale=t["og_locale"], og_type=og_type,
            image=image, media=MEDIA, jsonld="  " + ld.replace("\n", "\n  "), style=style, web_script=web_app.SCRIPT,
            web_url=web_app.link(code), web_nav=esc(web_app.WEB[code]["nav"]),
            home=path(code), machines=page_path(code), nav=esc(UI[code]["nav"]),
            nav_support=esc(t["nav_support"]), lang_label=esc(t["lang_label"]), code_upper=code.upper(),
            lang_menu=menu, body=body, app=APP, f_support=esc(t["f_support"]),
            f_privacy=esc(t["f_privacy"]), f_contact=esc(t["f_contact"]), made=esc(t["made"]))

    def card(code, slug):
        m = BY_SLUG[slug]
        d = DATA[m["id"]]["main"]
        # Search text: name in this language and English, plus muscles.
        all_muscles = DATA[m["id"]].get("muscles") or d["primary"]
        terms = " ".join([name(slug, code), m["names"]["en"], *muscles(code, all_muscles), *all_muscles]).lower()
        return (f'          <a class="mcard" href="{page_path(code, slug)}" data-cat="{m["category"]}"'
                f' data-muscles="{esc(" ".join(x.replace(" ", "_") for x in all_muscles))}" data-terms="{esc(terms)}">'
                f'<img src="{MEDIA}/posters/{d["slug"]}.jpg" alt="" width="640" height="360" loading="lazy" decoding="async">'
                f'<div><h3>{esc(name(slug, code))}</h3><p>{esc(", ".join(muscles(code, d["primary"])))}</p></div></a>')

    def crumbs(code, items):
        lis = "".join(f'<li><a href="{h}">{esc(n)}</a></li>' if h else f'<li aria-current="page">{esc(n)}</li>'
                      for n, h in items)
        return f'    <nav class="crumbs" aria-label="Breadcrumb"><ol>{lis}</ol></nav>'

    def breadcrumb_ld(code, items):
        return {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}

    def cta(code, slug):
        u = UI[code]
        return f"""    <section class="m-sec">
      <div class="cta">
        <img class="app-icon" src="/assets/icon-256.png" alt="GymSensei" width="96" height="96" loading="lazy">
        <h2>{esc(u["cta_h"])}</h2>
        <p class="lead" style="margin:0 auto 26px">{esc(u["cta_p"])}</p>
        {web_app.buttons(code, app_link(code, slug), esc(u["cta_btn"]), esc)}
        <p class="fine">{esc(web_app.WEB[code]["fine"])}</p>
      </div>
      <p class="disclaimer">{esc(u["disclaimer"])}</p>
    </section>"""

    def machine(code, m):
        u, slug, d = UI[code], m["slug"], DATA[m["id"]]
        ex = d["main"]
        nm = name(slug, code)
        ex_name = ex["name"][code]
        steps = ex["steps"][code]
        prim = muscles(code, ex["primary"])
        sec = muscles(code, [x for x in ex["secondary"] if x not in ex["primary"]])
        video, poster = f"{MEDIA}/videos/{ex['slug']}.mp4", f"{MEDIA}/posters/{ex['slug']}.jpg"
        # Generated guides (gen-*) have no footage: show the picture instead.
        has_video = not ex["slug"].startswith("gen-")
        media_html = (f'''<video autoplay muted loop playsinline preload="metadata" poster="{poster}" width="640" height="360" aria-label="{esc(u["video_label"].format(exercise=ex_name))}">
            <source src="{video}" type="video/mp4">
          </video>''' if has_video else
                      f'<img src="{poster}" alt="{esc(nm)}" width="640" height="360">')
        title = u["title"].format(name=nm)
        description = u["description"].format(name=nm)
        chips = lambda xs, cls: f'<ul class="chips {cls}">' + "".join(f"<li>{esc(x)}</li>" for x in xs) + "</ul>"
        muscles_html = f'<p class="label">{esc(u["primary"])}</p>{chips(prim, "primary")}'
        if sec:
            muscles_html += f'<p class="label">{esc(u["secondary"])}</p>{chips(sec, "")}'
        more = [x["name"][code] for x in d["more"]]
        more_html = ""
        if more:
            more_html = f"""    <section class="m-sec">
      <h2>{esc(u["more_h"])}</h2>
      {chips(more, "")}
    </section>
"""
        home_name = UI[code]["crumb_home"]
        trail = [(home_name, path(code)), (u["nav"], page_path(code)), (nm, None)]
        body = f"""{crumbs(code, trail)}
    <article>
      <div class="m-hero">
        <div>
          <span class="pill">{esc(u["eyebrow"])}</span>
          <h1>{esc(nm)}</h1>
          <p class="lead">{esc(m["intro"][code])}</p>
          {muscles_html}
          <div class="m-cta">{web_app.buttons(code, app_link(code, slug), esc(u["cta_btn"]), esc)}</div>
        </div>
        <div class="media">
          {media_html}
        </div>
      </div>

      <section class="m-sec">
        <h2>{esc(u["steps_h"].format(exercise=ex_name))}</h2>
        <ol class="how">
{chr(10).join(f"          <li><span>{esc(s)}</span></li>" for s in steps)}
        </ol>
      </section>
    </article>
{more_html}    <section class="m-sec">
      <h2>{esc(u["similar_h"])}</h2>
      <div class="cards">
{chr(10).join(card(code, s) for s in m["similar"])}
      </div>
    </section>
{cta(code, slug)}"""
        url = page_url(code, slug)
        jsonld = {"@context": "https://schema.org", "@graph": [
            {"@type": "HowTo", "@id": url + "#howto", "name": title, "description": description,
             "inLanguage": code, "image": poster, "url": url,
             "tool": [{"@type": "HowToTool", "name": nm}],
             "totalTime": f"PT{max(1, round(ex['seconds'] / 60))}M" if ex.get("seconds") else None,
             "step": [{"@type": "HowToStep", "position": i + 1, "text": s, "url": f"{url}#step-{i + 1}"}
                      for i, s in enumerate(steps)],
             "video": {"@type": "VideoObject", "name": ex_name, "description": m["intro"][code],
                       "thumbnailUrl": [poster], "contentUrl": video, "uploadDate": "2026-12-01",
                       "inLanguage": code}},
            breadcrumb_ld(code, [(home_name, BASE + path(code)), (u["nav"], page_url(code)), (nm, url)]),
        ]}
        if jsonld["@graph"][0]["totalTime"] is None:
            del jsonld["@graph"][0]["totalTime"]
        if not has_video:
            del jsonld["@graph"][0]["video"]
        return shell(code, slug, title, description, poster, "article", jsonld, body)

    def finder(code):
        f = FILTER_UI[code]
        cats = [c for c in CATEGORY_ORDER if any(m["category"] == c for m in CATALOG)]
        cat_chips = "".join(f'<button type="button" data-cat="{c}" aria-pressed="false">{esc(CATEGORY_LABEL[c][code])}</button>'
                            for c in cats)
        muscle_chips = "".join(f'<button type="button" data-muscle="{m.replace(" ", "_")}" aria-pressed="false">{esc(MUSCLES[m][code])}</button>'
                               for m in FILTER_MUSCLES)
        return f"""    <div class="finder" role="search">
      <label class="finder-search">
        <span class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">{esc(f["search"])}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input type="search" id="q" placeholder="{esc(f["placeholder"])}" autocomplete="off" enterkeyhint="search">
      </label>
      <div class="chiprow" aria-label="{esc(f["type"])}"><span class="lbl">{esc(f["type"])}</span><button type="button" data-cat="" aria-pressed="true">{esc(f["all"])}</button>{cat_chips}</div>
      <div class="chiprow" aria-label="{esc(f["muscle"])}"><span class="lbl">{esc(f["muscle"])}</span><button type="button" data-muscle="" aria-pressed="true">{esc(f["all"])}</button>{muscle_chips}</div>
      <div class="finder-meta"><span id="count" aria-live="polite"></span><button type="button" id="clear" hidden>{esc(f["clear"])}</button></div>
    </div>
    <p class="finder-empty" id="empty" hidden>{esc(f["empty"])}</p>"""

    def finder_script(code):
        count = json.dumps(FILTER_UI[code]["count"], ensure_ascii=False)
        return """    <script>
(function () {
  var q = document.getElementById("q"), countEl = document.getElementById("count"),
      clearBtn = document.getElementById("clear"), empty = document.getElementById("empty"),
      cards = [].slice.call(document.querySelectorAll(".mcard[data-terms]")),
      sections = [].slice.call(document.querySelectorAll("section[data-group]")),
      state = { cat: "", muscle: "" }, tpl = """ + count + """;
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  cards.forEach(function (c) { c._t = norm(c.dataset.terms); c._m = " " + c.dataset.muscles + " "; });
  function apply(push) {
    var words = norm(q.value.trim()).split(/\s+/).filter(Boolean), shown = 0;
    cards.forEach(function (c) {
      var ok = (!state.cat || c.dataset.cat === state.cat) &&
               (!state.muscle || c._m.indexOf(" " + state.muscle + " ") >= 0) &&
               words.every(function (w) { return c._t.indexOf(w) >= 0; });
      c.hidden = !ok; if (ok) shown++;
    });
    sections.forEach(function (s) { s.hidden = !s.querySelector(".mcard:not([hidden])"); });
    countEl.textContent = tpl.replace("{n}", shown);
    empty.hidden = shown > 0;
    var filtered = words.length || state.cat || state.muscle;
    clearBtn.hidden = !filtered;
    if (push && window.history.replaceState) {
      var p = new URLSearchParams();
      if (q.value.trim()) p.set("q", q.value.trim());
      if (state.cat) p.set("type", state.cat);
      if (state.muscle) p.set("muscle", state.muscle);
      var s = p.toString();
      history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
    }
  }
  function select(row, attr, value) {
    state[attr] = value;
    [].forEach.call(row.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", String((b.dataset[attr] || "") === value));
    });
  }
  [].forEach.call(document.querySelectorAll(".chiprow"), function (row) {
    row.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var attr = "cat" in b.dataset ? "cat" : "muscle";
      var value = b.dataset[attr] || "";
      if (state[attr] === value && value) value = "";
      select(row, attr, value); apply(true);
    });
  });
  q.addEventListener("input", function () { apply(true); });
  clearBtn.addEventListener("click", function () {
    q.value = "";
    [].forEach.call(document.querySelectorAll(".chiprow"), function (row, i) { select(row, i === 0 ? "cat" : "muscle", ""); });
    apply(true); q.focus();
  });
  // Shared links keep their filters: ?q=…&type=…&muscle=…
  var params = new URLSearchParams(location.search), rows = document.querySelectorAll(".chiprow");
  if (params.get("q")) q.value = params.get("q");
  if (params.get("type")) select(rows[0], "cat", params.get("type"));
  if (params.get("muscle")) select(rows[1], "muscle", params.get("muscle"));
  // A chip picked by the link may sit past the edge of its scrolling row.
  [].forEach.call(rows, function (row) {
    var on = row.querySelector('button[aria-pressed="true"]');
    if (on && on.offsetLeft + on.offsetWidth > row.clientWidth) row.scrollLeft = on.offsetLeft - 60;
  });
  apply(false);
})();
    </script>"""

    def section(code, category):
        items = [m for m in CATALOG if m["category"] == category]
        if not items:
            return ""
        return f"""    <section class="m-sec" id="{category}" data-group="{category}">
      <h2>{esc(CATEGORY_LABEL[category][code])}</h2>
      <div class="cards">
{chr(10).join(card(code, m["slug"]) for m in items)}
      </div>
    </section>"""

    def index(code):
        u = UI[code]
        home_name = u["crumb_home"]
        trail = [(home_name, path(code)), (u["nav"], None)]
        body = f"""{crumbs(code, trail)}
    <div class="section-head" style="text-align:left;margin:0 0 28px;max-width:720px">
      <h1>{esc(u["index_h1a"])} <span class="red">{esc(u["index_h1b"])}</span></h1>
      <p class="lead" style="margin:0">{esc(u["index_lead"])}</p>
      <div class="m-cta">{web_app.buttons(code, app_link(code, None), esc(u["cta_btn"]), esc)}</div>
    </div>
{finder(code)}
{chr(10).join(section(code, cat) for cat in CATEGORY_ORDER)}
{cta(code, None)}
{finder_script(code)}"""
        url = page_url(code)
        jsonld = {"@context": "https://schema.org", "@graph": [
            {"@type": "CollectionPage", "name": u["index_title"], "description": u["index_description"],
             "url": url, "inLanguage": code,
             "mainEntity": {"@type": "ItemList", "itemListElement": [
                 {"@type": "ListItem", "position": i + 1, "name": name(m["slug"], code), "url": page_url(code, m["slug"])}
                 for i, m in enumerate(CATALOG)]}},
            breadcrumb_ld(code, [(home_name, BASE + path(code)), (u["nav"], url)]),
        ]}
        return shell(code, None, u["index_title"], u["index_description"], f"{BASE}/og.png", "website", jsonld, body)

    def write(root):
        written = []
        for code in LANGS:
            base = Path(root) / ("machines" if code == "en" else f"{code}/machines")
            base.mkdir(parents=True, exist_ok=True)
            (base / "index.html").write_text(index(code))
            written.append(base / "index.html")
            for m in CATALOG:
                (base / f"{m['slug']}.html").write_text(machine(code, m))
                written.append(base / f"{m['slug']}.html")
        return written

    def sitemap_urls():
        out = []
        for slug in [None] + [m["slug"] for m in CATALOG]:
            a = "\n".join(f'    <xhtml:link rel="alternate" hreflang="{c}" href="{page_url(c, slug)}"/>' for c in LANGS)
            a += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{page_url("en", slug)}"/>'
            for c in LANGS:
                out.append(f"""  <url>
    <loc>{page_url(c, slug)}</loc>
    <lastmod>{UPDATED}</lastmod>
{a}
  </url>""")
        return "\n".join(out)

    return write, sitemap_urls, page_path
