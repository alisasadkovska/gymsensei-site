"""Machine pages: /machines/ and /machines/<slug> in every language.

Called from build.py. Hand-written copy: machines_copy.py.
App content (names, steps, muscles): machines_data.json, made by export_machines.py.
"""
import json
from pathlib import Path
import re
import web_app
import layout
from intros_en import INTRO_EN
from cards_copy import CARDS, CARD_UI
from seo_copy import MTITLES, MDESC, MDESC_MORE, LEVEL, LEVELS, EX_COUNT, HUBS, HUB_UI, INDEX_TITLE, INDEX_DESC
from machines_copy import (MACHINES, MUSCLES, NAMES, UI, AUTO_IDS, CATEGORY_LABEL,
                           CATEGORY_PHRASE, AUTO_INTRO, AND, LOWER_IN_TEXT, FILTER_UI, FILTER_MUSCLES)

MEDIA = "https://pub-3447d4dd2f624b1b9edc3070fd781b52.r2.dev"
DATA = json.loads(Path(__file__).with_name("machines_data.json").read_text())
UPDATED = "2026-12-25"
LANG_CODES = ["en", "de", "es", "fr", "uk"]
CATEGORY_ORDER = ["machine_pin", "machine_plate", "cable", "free_weights", "benches_racks",
                  "bodyweight", "bodyweight_station", "cardio", "functional"]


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
        intro["en"] = INTRO_EN[slug]
        items.append(dict(id=mid, slug=slug, names=names, intro=intro, category=d["category"], similar=[]))
    # Two machines with the same name in a language: say which one is plate-loaded.
    for c in LANG_CODES:
        seen = {}
        for item in items:
            nm = item["names"][c]
            if nm in seen:
                item["names"] = dict(item["names"], **{c: f"{nm} ({CATEGORY_LABEL[item['category']][c]})"})
            seen[nm] = True
    # The library cards without a machine lead to each other.
    machines = list(items)
    slugs = [c["slug"] for c in CARDS]
    cards = [dict(c, card=True, names=DATA[c["id"]]["name"], category=DATA[c["id"]]["category"],
                  similar=(slugs[i + 1:] + slugs[:i])[:4]) for i, c in enumerate(CARDS)]
    # Similar machines: the hand-picked ones first, then those that train the same muscles.
    for item in items:
        mine = DATA[item["id"]]
        main, every = set(mine["main"]["primary"]), set(mine["muscles"])

        def score(x):
            d = DATA[x["id"]]
            return (3 * len(main & set(d["main"]["primary"])) / max(1, len(main | set(d["main"]["primary"])))
                    + len(every & set(d["muscles"])) / max(1, len(every | set(d["muscles"])))
                    + (.6 if x["category"] == item["category"] else 0))
        rest = sorted((x for x in machines if x is not item and x["slug"] not in item["similar"]), key=score, reverse=True)
        item["similar"] = (item["similar"] + [x["slug"] for x in rest])[:4]
    return items + cards


CATALOG = _catalog()
BY_SLUG = {m["slug"]: m for m in CATALOG}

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
  <meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">
  <meta name="color-scheme" content="dark light">
  <meta name="apple-itunes-app" content="app-id=6793186992, affiliate-data=pt=122411154&amp;ct=webmachines">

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
{header}

  <main class="wrap">
{body}
  </main>

{footer}
</body>
</html>
"""


def make(ctx):
    """ctx: dict with STYLE, T, LANGS, BASE, APP, esc, path from build.py."""
    T, LANGS, BASE, APP, esc, path = (ctx[k] for k in ("T", "LANGS", "BASE", "APP", "esc", "path"))
    style = ctx["STYLE"]

    def page_path(code, slug=None):
        return f"{path(code)}machines/" + (slug or "")

    def page_url(code, slug=None):
        return BASE + page_path(code, slug)

    def app_link(code, slug):
        return layout.store("webmachines")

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
            image=image, media=MEDIA, jsonld="  " + ld.replace("\n", "\n  "), style=style, web_script=web_app.SCRIPT, body=body,
            header=layout.header(code, path(code), page_path(code), UI[code]["nav"], t["nav_how"], t["nav_support"],
                                 app_link(code, slug), t["lang_label"], menu, esc),
            footer=layout.footer(code, path(code), page_path(code), UI[code]["nav"], app_link(code, slug), t, esc))

    def card(code, slug):
        m = BY_SLUG[slug]
        d = DATA[m["id"]]["main"]
        # Search text: name in this language and English, plus muscles.
        all_muscles = DATA[m["id"]].get("muscles") or d["primary"]
        terms = " ".join([name(slug, code), m["names"]["en"], *muscles(code, all_muscles), *all_muscles]).lower()
        return (f'          <a class="mcard" href="{page_path(code, slug)}" data-cat="{m["category"]}"'
                f' data-muscles="{esc(" ".join(x.replace(" ", "_") for x in all_muscles))}" data-terms="{esc(terms)}">'
                f'<img src="{MEDIA}/posters/{d["poster"]}.jpg" alt="{esc(name(slug, code))}" width="640" height="360" loading="lazy" decoding="async">'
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
        <div>
          <h2>{esc(u["cta_h"])}</h2>
          <p class="lead">{esc(u["cta_p"])}</p>
          {web_app.buttons(code, app_link(code, slug), esc(u["cta_btn"]), esc)}
          <p class="fine">{esc(web_app.WEB[code]["fine"])}</p>
        </div>
        <img class="app-icon" src="/assets/icon-512.png" alt="" width="168" height="168" loading="lazy">
      </div>
      <p class="disclaimer">{esc(u["disclaimer"])}</p>
    </section>"""

    def hub_link(code, muscle):
        """A muscle's name, linked to its page when it has one."""
        label = esc(MUSCLES[muscle][code] if muscle in MUSCLES else muscle)
        return f'<a href="{page_path(code, HUBS[muscle]["slug"])}">{label}</a>' if muscle in HUBS else label

    def hub_tags(code):
        return ('<ul class="tags">' + "".join(
            f'<li><a href="{page_path(code, h["slug"])}">{esc(h["h1"][code])}</a></li>' for h in HUBS.values()) + "</ul>")

    def steps_html(steps, indent="          "):
        return "\n".join(f"{indent}<li><span>{esc(x)}</span></li>" for x in steps)

    def low(code, ms):
        """'back, biceps and core' in the page's language, for the middle of a sentence."""
        text = _muscle_text(ms, code)
        return text[:1].lower() + text[1:] if code in LOWER_IN_TEXT else text

    def page_title(code, nm):
        """The fullest title that still fits in Google's result (about 60 characters)."""
        options = [x.format(name=nm) for x in MTITLES[code]]
        return next((x for x in options if len(x) <= 60), options[-1])

    def machine(code, m):
        u, slug, d = UI[code], m["slug"], DATA[m["id"]]
        ex = d["main"]
        nm = name(slug, code)
        ex_name = ex["name"][code]
        steps = ex["steps"][code]
        prim = muscles(code, ex["primary"])
        sec = muscles(code, [x for x in ex["secondary"] if x not in ex["primary"]])
        video, poster = f"{MEDIA}/videos/{ex['slug']}.mp4", f"{MEDIA}/posters/{ex['poster']}.jpg"
        # Generated guides (gen-*) have no footage: show the picture instead.
        has_video = not ex["slug"].startswith("gen-")
        media_html = (f'''<video autoplay muted loop playsinline preload="metadata" poster="{poster}" width="640" height="360" aria-label="{esc(u["video_label"].format(exercise=ex_name))}">
            <source src="{video}" type="video/mp4">
          </video>''' if has_video else
                      f'<img src="{poster}" alt="{esc(nm)}" width="640" height="360">')
        is_card, cu = m.get("card"), CARD_UI[code]
        title = page_title(code, nm)
        more = [x for x in d["more"] if x["name"][code] != ex_name]
        description = (MDESC_MORE if len(more) > 1 else MDESC)[code].format(
            name=nm, muscles=low(code, ex["primary"]), steps=len(steps), more=len(more))
        heading = f'<small>{esc(u["eyebrow"])}</small> {esc(nm)}'
        if is_card:
            heading, count = esc(m["h1"][code]), 1 + len(more)
            title = cu["title"].format(h1=m["h1"][code], n=count)
            title = title if len(title) <= 65 else m["h1"][code]
            named = [ex_name] + [x["name"][code] for x in more[:2]]
            desc = cu["desc_activity" if m["category"] == "cardio" else "desc"]
            # Two names when three would be all of them, or too long for Google.
            description = desc.format(n=count, names=", ".join(named))
            if count <= 3 or len(description) > 158:
                description = desc.format(n=count, names=", ".join(named[:2]))
            if len(description) > 158:
                description = desc.format(n=count, names=ex_name)
        links = lambda ms: ", ".join(hub_link(code, x) for x in ms)
        secondary = [x for x in ex["secondary"] if x not in ex["primary"]]
        facts = [(u["primary"], links(ex["primary"]))]
        if secondary:
            facts.append((u["secondary"], links(secondary)))
        facts += [(FILTER_UI[code]["type"], esc(CATEGORY_LABEL[m["category"]][code])),
                  (LEVEL[code], esc(LEVELS[ex["difficulty"]][code])),
                  (EX_COUNT[code], str(1 + len(more)))]
        # Everything else for this machine is one tap away in the web app.
        all_link = (f'''      <p class="all-ex"><a href="/app/?lang={code}#/library/m/{m["id"]}">{esc(cu["all"].format(n=d["total"]))}</a></p>
''' if d["total"] > 1 + len(d["more"]) else "")
        facts_html = "\n".join(f"        <div><dt>{esc(k)}</dt><dd>{v}</dd></div>" for k, v in facts)
        pic = lambda x, alt: (f'<img src="{MEDIA}/posters/{x["poster"]}.jpg" alt="{esc(alt)}" width="640" height="360" loading="lazy" decoding="async">'
                              if x["poster"] else "")
        more_html = ""
        if more:
            rows = "\n".join(f"""        <details>
          <summary>{pic(x, x["name"][code])}
            <div><h3>{esc(x["name"][code])}</h3><p>{esc(", ".join(muscles(code, x["primary"])))}</p></div></summary>
          <ol class="how">
{steps_html(x["steps"][code], "            ")}
          </ol>
        </details>""" for x in more)
            more_html = f"""    <section class="m-sec">
      <h2>{esc(cu["more"] if is_card else u["more_h"])}</h2>
      <div class="ex">
{rows}
      </div>
{all_link}    </section>
"""
        home_name = UI[code]["crumb_home"]
        trail = [(home_name, path(code)), (u["nav"], page_path(code)), (nm, None)]
        body = f"""{crumbs(code, trail)}
    <article>
      <div class="m-hero">
        <div>
          <h1>{heading}</h1>
          <p class="lead">{esc(m["intro"][code])}</p>
          {web_app.buttons(code, app_link(code, slug), esc(u["cta_btn"]), esc)}
        </div>
        <div class="media">
          {media_html}
        </div>
      </div>
      <dl class="facts">
{facts_html}
      </dl>

      <section class="m-sec">
        <h2>{esc(u["steps_h"].format(exercise=ex_name))}</h2>
        <ol class="how">
{steps_html(steps)}
        </ol>
      </section>
    </article>
{more_html}    <section class="m-sec">
      <h2>{esc(cu["similar"] if is_card else u["similar_h"])}</h2>
      <div class="cards">
{chr(10).join(card(code, s) for s in m["similar"])}
      </div>
    </section>
{cta(code, slug)}"""
        url = page_url(code, slug)
        jsonld = {"@context": "https://schema.org", "@graph": [
            {"@type": "HowTo", "@id": url + "#howto", "name": ex_name if is_card else title, "description": description,
             "inLanguage": code, "image": poster, "url": url,
             **({} if is_card else {"tool": [{"@type": "HowToTool", "name": nm}]}),
             "totalTime": f"PT{max(1, round(ex['seconds'] / 60))}M" if ex.get("seconds") else None,
             "step": [{"@type": "HowToStep", "position": i + 1, "text": s, "url": f"{url}#step-{i + 1}"}
                      for i, s in enumerate(steps)]},
            breadcrumb_ld(code, [(home_name, BASE + path(code)), (u["nav"], page_url(code)), (nm, url)]),
        ]}
        if jsonld["@graph"][0]["totalTime"] is None:
            del jsonld["@graph"][0]["totalTime"]
        if has_video:
            jsonld["@graph"].append({
                "@type": "VideoObject", "name": f"{nm}: {ex_name}", "description": m["intro"][code],
                "thumbnailUrl": [poster], "contentUrl": video, "uploadDate": "2026-12-01T00:00:00+00:00",
                "duration": f"PT{max(1, round(ex.get('seconds') or 1))}S", "inLanguage": code})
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
        return r"""    <script>
(function () {
  var q = document.getElementById("q"), countEl = document.getElementById("count"),
      clearBtn = document.getElementById("clear"), empty = document.getElementById("empty"),
      cards = [].slice.call(document.querySelectorAll(".mcard[data-terms]")),
      sections = [].slice.call(document.querySelectorAll("section[data-group]")),
      state = { cat: "", muscle: "" }, tpl = """ + count + r""";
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

    def hub(code, muscle):
        """'Gym machines for chest': every piece of equipment that trains one muscle."""
        h, u, hu = HUBS[muscle], UI[code], HUB_UI[code]
        machines = [m for m in CATALOG if not m.get("card")]
        primary = [m for m in machines if muscle in DATA[m["id"]]["main"]["primary"] and m["slug"] != "foam-roller"]
        rank = lambda m: (len(DATA[m["id"]]["main"]["primary"]), CATEGORY_ORDER.index(m["category"]))
        primary.sort(key=rank)
        also = sorted((m for m in machines if m not in primary and muscle in DATA[m["id"]]["muscles"]
                       and m["slug"] != "foam-roller"), key=rank)
        h1, url = h["h1"][code], page_url(code, h["slug"])
        count = len(primary) + len(also)
        title = hu["title"].format(h1=h1, n=count)
        names = ", ".join(name(m["slug"], code) for m in primary[:3])
        lead = hu["lead"].format(names=names)
        meta = hu["meta"].format(n=count, names=names)
        grid = lambda ms: '      <div class="cards">\n' + "\n".join(card(code, m["slug"]) for m in ms) + "\n      </div>"
        others = "".join(f'<li><a href="{page_path(code, x["slug"])}">{esc(x["h1"][code])}</a></li>'
                         for k, x in HUBS.items() if k != muscle)
        also_html = f"""    <section class="m-sec">
      <h2>{esc(hu["also"])}</h2>
{grid(also)}
    </section>
""" if also else ""
        body = f"""{crumbs(code, [(u["crumb_home"], path(code)), (u["nav"], page_path(code)), (h1, None)])}
    <h1 class="page-h1">{esc(h1)}</h1>
    <p class="lead" style="margin-top:16px">{esc(lead)}</p>
    <section class="m-sec">
      <h2>{esc(hu["main"])}</h2>
{grid(primary)}
    </section>
{also_html}    <section class="m-sec">
      <h2>{esc(hu["others"])}</h2>
      <ul class="tags">{others}</ul>
    </section>
{cta(code, h["slug"])}"""
        jsonld = {"@context": "https://schema.org", "@graph": [
            {"@type": "CollectionPage", "name": h1, "description": lead, "url": url, "inLanguage": code,
             "mainEntity": {"@type": "ItemList", "itemListElement": [
                 {"@type": "ListItem", "position": i + 1, "name": name(m["slug"], code), "url": page_url(code, m["slug"])}
                 for i, m in enumerate(primary + also)]}},
            breadcrumb_ld(code, [(u["crumb_home"], BASE + path(code)), (u["nav"], page_url(code)), (h1, url)])]}
        return shell(code, h["slug"], title, meta, f"{MEDIA}/posters/{DATA[primary[0]['id']]['main']['poster']}.jpg",
                     "website", jsonld, body)

    def index(code):
        u = UI[code]
        home_name = u["crumb_home"]
        trail = [(home_name, path(code)), (u["nav"], None)]
        body = f"""{crumbs(code, trail)}
    <h1 class="page-h1">{esc(u["index_h1a"])} {esc(u["index_h1b"])}</h1>
    <p class="lead" style="margin-top:16px">{esc(u["index_lead"])}</p>
{finder(code)}
{chr(10).join(section(code, cat) for cat in CATEGORY_ORDER)}
    <section class="m-sec">
      <h2>{esc(HUB_UI[code]["by_muscle"])}</h2>
      {hub_tags(code)}
    </section>
{cta(code, None)}
{finder_script(code)}"""
        url = page_url(code)
        jsonld = {"@context": "https://schema.org", "@graph": [
            {"@type": "CollectionPage", "name": INDEX_TITLE[code], "description": INDEX_DESC[code],
             "url": url, "inLanguage": code,
             "mainEntity": {"@type": "ItemList", "itemListElement": [
                 {"@type": "ListItem", "position": i + 1, "name": name(m["slug"], code), "url": page_url(code, m["slug"])}
                 for i, m in enumerate(CATALOG)]}},
            breadcrumb_ld(code, [(home_name, BASE + path(code)), (u["nav"], url)]),
        ]}
        return shell(code, None, INDEX_TITLE[code], INDEX_DESC[code], f"{BASE}/og.png", "website", jsonld, body)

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
            for muscle, h in HUBS.items():
                (base / f"{h['slug']}.html").write_text(hub(code, muscle))
                written.append(base / f"{h['slug']}.html")
        return written

    def sitemap_urls():
        out = []
        for slug in [None] + [h["slug"] for h in HUBS.values()] + [m["slug"] for m in CATALOG]:
            a = "\n".join(f'    <xhtml:link rel="alternate" hreflang="{c}" href="{page_url(c, slug)}"/>' for c in LANGS)
            a += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{page_url("en", slug)}"/>'
            for c in LANGS:
                out.append(f"""  <url>
    <loc>{page_url(c, slug)}</loc>
    <lastmod>{UPDATED}</lastmod>
{a}
  </url>""")
        return "\n".join(out)

    def popular(code, slugs):
        """Machine cards for the home page."""
        return "\n".join(card(code, x) for x in slugs) + "", hub_tags(code)

    return write, sitemap_urls, page_path, popular
