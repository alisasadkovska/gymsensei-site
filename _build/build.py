#!/usr/bin/env python3
"""Builds the GymSensei landing page in every language.

    python3 build.py <site-root>

Writes the landing page, support.html and privacy.html for every language
(English at the root, others under /<lang>/) and sitemap.xml with hreflang
alternates. Landing copy: strings.py. Support/privacy copy: legal/<page>.<lang>.html.
"""
import hashlib, html, json, sys
from pathlib import Path
from string import Template
from strings import LANGS, T
import web_app
import layout
from home_copy import HOME, POPULAR, VIDEO

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
BASE = "https://gymsensei.fitness"
APP = "https://apps.apple.com/app/id6793186992"
STORE = layout.store("website")
CSS = Path(__file__).with_name("style.css").read_text()
# The version makes browsers fetch the file again after a change.
STYLE = f'<link rel="stylesheet" href="/assets/site.css?v={hashlib.sha1(CSS.encode()).hexdigest()[:8]}">'


def url(code):
    return f"{BASE}/" if code == "en" else f"{BASE}/{code}/"


def path(code):
    return "/" if code == "en" else f"/{code}/"


def esc(s):
    return html.escape(s, quote=True)


PAGE = Template("""<!DOCTYPE html>
<html lang="$lang">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

  $web_script
  <title>$title</title>
  <meta name="description" content="$description">
  <link rel="canonical" href="$url">
  <script>(function(){var p=location.pathname,n=p.replace(/\\/index\\.html$$/,"/").replace(/\\.html$$/,"");if(n!==p)history.replaceState(null,"",n+location.search+location.hash)})();</script>
$alternates
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#0A0A0B" media="(prefers-color-scheme: dark)">
  <meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">
  <meta name="color-scheme" content="dark light">

  <!-- Safari shows an "Open in App Store" banner on iPhone -->
  <meta name="apple-itunes-app" content="app-id=6793186992, affiliate-data=pt=122411154&amp;ct=website">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="GymSensei">
  <meta property="og:locale" content="$og_locale">
$og_alternates
  <meta property="og:title" content="$og_title">
  <meta property="og:description" content="$og_desc">
  <meta property="og:url" content="$url">
  <meta property="og:image" content="https://gymsensei.fitness/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://gymsensei.fitness/og.png">

  <link rel="preload" as="image" href="/assets/video/intro.webp" fetchpriority="high">
  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">

  <script type="application/ld+json">
$jsonld
  </script>

  $style
</head>
<body>
$header

  <main>
    <div class="wrap">
      <div class="hero">
        <div>
          <h1>$h1a <span class="red">$h1b</span></h1>
          <p class="lead">$lead</p>
          <div class="btns"><a class="btn b-ios" href="$app">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a1 1 0 0 1 1 1v9.59l3.3-3.3a1 1 0 1 1 1.4 1.42l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.42l3.3 3.3V4a1 1 0 0 1 1-1zM5 19a1 1 0 1 0 0 2h14a1 1 0 1 0 0-2H5z"/></svg>
            $btn
          </a><a class="btn b-web" href="$web_url">$web_btn</a></div>
          <p class="fine">$fine<br>$web_fine</p>
        </div>
        <div class="stage">
          <video id="intro" src="/assets/video/intro.mp4" poster="/assets/video/intro.webp" width="720" height="1280" muted loop playsinline preload="metadata" aria-label="$video_label"></video>
          <button type="button" id="intro-btn" aria-label="$video_play" data-play="$video_play" data-pause="$video_pause">
            <svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>
            <svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.6-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z"/></svg>
          </button>
        </div>
      </div>
    </div>

    <section id="how">
      <div class="wrap">
        <div class="head">
          <h2>$how_h2a $how_h2b</h2>
          <p>$how_sub</p>
        </div>
        <div class="panels swipe">
$panels
        </div>
        <div class="facts4">
$features
        </div>
      </div>
    </section>

    <section id="machines">
      <div class="wrap">
        <div class="head row"><h2>$pop</h2><a class="more" href="$machines_url">$pop_all</a></div>
        <div class="cards swipe">
$popular
        </div>
        $hubs
      </div>
    </section>

    <section id="pricing">
      <div class="wrap">
        <div class="head">
          <h2>$price_h2</h2>
          <p>$price_sub</p>
        </div>
        <div class="plans">
          <div class="plan">
            <h3>$free_h</h3>
            <p class="sub">$free_sub</p>
            <ul>
$free_items
            </ul>
          </div>
          <div class="plan pro">
            <h3>GymSensei PRO</h3>
            <p class="sub">$pro_sub</p>
            <ul>
$pro_items
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section id="faq">
      <div class="wrap">
        <div class="head"><h2>$faq_h2</h2></div>
        <div class="faq">
$faq
        </div>
      </div>
    </section>

    <section>
      <div class="wrap">
        <div class="cta">
          <div>
            <h2>$cta_h2a $cta_h2b</h2>
            <p class="lead">$cta_lead</p>
            <div class="btns"><a class="btn b-ios" href="$app">$btn</a><a class="btn b-web" href="$web_url">$web_btn</a></div>
          </div>
          <img class="app-icon" src="/assets/icon-512.png" alt="$icon_alt" width="168" height="168" loading="lazy">
        </div>
      </div>
    </section>
  </main>

$footer
  <script>
(function () {
  var v = document.getElementById("intro"), b = document.getElementById("intro-btn"), stopped = false;
  function sync() { b.classList.toggle("playing", !v.paused); b.setAttribute("aria-label", v.paused ? b.dataset.play : b.dataset.pause); }
  function play() { v.muted = true; var p = v.play(); if (p) p.catch(function () {}); }
  v.addEventListener("play", sync); v.addEventListener("pause", sync);
  b.addEventListener("click", function () { stopped = !v.paused; if (stopped) v.pause(); else play(); });
  // Plays only while it's on screen, and waits for a tap if the visitor prefers less motion.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) stopped = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) {
    if (!e[0].isIntersecting) v.pause(); else if (!stopped) play();
  }, { threshold: .25 }).observe(v);
  else if (!stopped) play();
})();
  </script>
</body>
</html>
""")

SHOTS = ["scan", "any-gym", "library", "guided", "lookalikes", "progress"]


def shot(code, name):
    """App Store screenshots: Spanish ones for Spanish, English for the rest."""
    return f"/assets/shots/{name}-{'es' if code == 'es' else 'en'}.webp"


def web_faq(code):
    """The FAQ with the web version: Android question added, devices answer extended."""
    w, faq = web_app.WEB[code], list(T[code]["faq"])
    q, a = faq[-1]  # "Which devices and languages are supported?"
    faq[-1] = (q, w["device"] + a[a.index(". ") + 1:])
    return faq[:-1] + [w["faq"], faq[-1]]


def render(code):
    t = T[code]
    e = {k: esc(v) for k, v in t.items() if isinstance(v, str)}

    alternates = "\n".join(
        f'  <link rel="alternate" hreflang="{c}" href="{url(c)}">' for c in LANGS
    ) + f'\n  <link rel="alternate" hreflang="x-default" href="{url("en")}">'
    og_alternates = "\n".join(
        f'  <meta property="og:locale:alternate" content="{T[c]["og_locale"]}">' for c in LANGS if c != code
    )
    lang_menu = "\n".join(
        f'            <li><a href="{path(c)}" hreflang="{c}" lang="{c}"'
        + (' aria-current="page"' if c == code else "")
        + f'>{esc(T[c]["lang_name"])}</a></li>'
        for c in LANGS
    )
    h = HOME[code]

    def panel(name, alt, title, text, cls="", up=False):
        return f"""          <article class="panel{cls}">
            <div class="txt"><h3>{esc(title)}</h3><p>{esc(text)}</p></div>
            <div class="shot{' up' if up else ''}"><img src="{shot(code, name)}" alt="{esc(h["alt"][alt])}" width="640" height="1354" loading="lazy"></div>
          </article>"""

    st = t["steps"]
    panels = "\n".join([
        panel("any-gym", "any", st[0]["h"], st[0]["p"]),
        panel("library", "library", st[1]["h"], st[1]["p"]),
        panel("guided", "guided", st[2]["h"], st[2]["p"]),
        panel("lookalikes", "look", *h["look"], cls=" wide", up=True),
        panel("progress", "prog", *h["prog"]),
    ])
    # Plans, voice coach and gyms; the scanner, guide and history are in the panels.
    features = "\n".join(f"          <div><h3>{esc(a)}</h3><p>{esc(b)}</p></div>"
                         for a, b in [(f["h"], f["p"]) for f in t["features"][2:5]] + [h["extra"]])
    popular, hubs = MACHINE_POPULAR(code, POPULAR)
    items = lambda xs: "\n".join(f"              <li>{esc(x)}</li>" for x in xs)
    faq = "\n".join(f"""        <details>
          <summary>{esc(q)}</summary>
          <p>{esc(a)}</p>
        </details>""" for q, a in web_faq(code))

    app = {
        "@type": "MobileApplication",
        "name": "GymSensei: Gym Machine Scanner",
        "url": url(code),
        "inLanguage": code,
        "image": f"{BASE}/assets/icon-512.png",
        "screenshot": [BASE + shot(code, n) for n in SHOTS],
        "operatingSystem": "iOS 17.6",
        "applicationCategory": "HealthApplication",
        "description": t["json_desc"],
        "downloadUrl": APP,
        "installUrl": APP,
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        "publisher": {"@id": f"{BASE}/#org"},
    }
    jsonld = json.dumps({"@context": "https://schema.org", "@graph": [
        {"@type": "WebSite", "@id": f"{BASE}/#site", "name": "GymSensei", "url": f"{BASE}/", "publisher": {"@id": f"{BASE}/#org"}},
        {"@type": "Organization", "@id": f"{BASE}/#org", "name": "GymSensei", "url": f"{BASE}/", "logo": f"{BASE}/assets/icon-512.png", "sameAs": layout.social_links()},
        app,
    ]}, ensure_ascii=False, indent=2).replace("\n", "\n  ")
    jsonld = "  " + jsonld

    e.update(title=esc(h["title"]), description=esc(h["description"]))
    return PAGE.substitute(
        e, lang=code, url=url(code), app=STORE, style=STYLE,
        alternates=alternates, og_alternates=og_alternates, jsonld=jsonld,
        header=layout.header(code, path(code), MACHINE_PATH(code), MACHINES_NAV[code], t["nav_how"], t["nav_support"],
                             STORE, t["lang_label"], lang_menu, esc),
        footer=layout.footer(code, path(code), MACHINE_PATH(code), MACHINES_NAV[code], STORE, t, esc),
        video_label=esc(VIDEO[code][0]), video_play=esc(VIDEO[code][1]), video_pause=esc(VIDEO[code][2]), panels=panels, features=features,
        pop=esc(h["pop"]), pop_all=esc(h["pop_all"]), popular=popular, hubs=hubs,
        free_items=items(t["free_items"]), pro_items=items(t["pro_items"]), faq=faq,
        web_script=web_app.SCRIPT, web_url=web_app.link(code), web_btn=esc(web_app.WEB[code]["btn"]),
        web_fine=esc(web_app.WEB[code]["fine"]), machines_url=MACHINE_PATH(code),
    )


# ---------------------------------------------------------------- support / privacy
LEGAL_DIR = Path(__file__).with_name("legal")
def legal_url(code, page):
    return f"{BASE}{path(code)}{page}"


def render_legal(code, page):
    import re
    src = (LEGAL_DIR / f"{page}.{code}.html").read_text()
    title = re.search(r"<!--title: (.*?)-->", src).group(1)
    desc = re.search(r"<!--description: (.*?)-->", src).group(1)
    main = re.sub(r"<!--.*?-->\n", "", src).rstrip("\n")
    main = main.replace('href="privacy.html"', 'href="privacy"').replace('href="/privacy.html"', 'href="/privacy"').replace('href="support.html"', 'href="support"')
    main = main.replace("<table>", '<div class="table-scroll"><table>').replace("</table>", "</table></div>")
    home = path(code)
    alternates = "\n".join(f'<link rel="alternate" hreflang="{c}" href="{legal_url(c, page)}">' for c in LANGS)
    alternates += f'\n<link rel="alternate" hreflang="x-default" href="{legal_url("en", page)}">'
    menu = "\n".join(
        f'      <li><a href="{path(c)}{page}" hreflang="{c}" lang="{c}"'
        + (' aria-current="page"' if c == code else "") + f'>{esc(T[c]["lang_name"])}</a></li>'
        for c in LANGS)
    return f"""<!DOCTYPE html>
<html lang="{code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="apple-itunes-app" content="app-id=6793186992, affiliate-data=pt=122411154&amp;ct=website">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{legal_url(code, page)}">
<script>(function(){{var p=location.pathname,n=p.replace(/\\/index\\.html$/,"/").replace(/\\.html$/,"");if(n!==p)history.replaceState(null,"",n+location.search+location.hash)}})();</script>
{alternates}
<link rel="icon" href="/favicon.png" type="image/png">
{web_app.SCRIPT}
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
{STYLE}
</head>
<body>
{layout.header(code, home, home + "machines/", MACHINES_NAV[code], T[code]["nav_how"], T[code]["nav_support"], STORE, T[code]["lang_label"], menu, esc)}

  <main class="wrap"><div class="legal">
{main}
  </div></main>

{layout.footer(code, home, home + "machines/", MACHINES_NAV[code], STORE, T[code], esc)}
</body>
</html>
"""


def sitemap():
    alts = "\n".join(f'    <xhtml:link rel="alternate" hreflang="{c}" href="{url(c)}"/>' for c in LANGS)
    alts += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{url("en")}"/>'
    urls = "\n".join(f"""  <url>
    <loc>{url(c)}</loc>
    <lastmod>2026-12-23</lastmod>
{alts}
  </url>""" for c in LANGS)
    def group(page):
        a = "\n".join(f'    <xhtml:link rel="alternate" hreflang="{c}" href="{legal_url(c, page)}"/>' for c in LANGS)
        a += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{legal_url("en", page)}"/>'
        return "\n".join(f"""  <url>
    <loc>{legal_url(c, page)}</loc>
    <lastmod>2026-12-09</lastmod>
{a}
  </url>""" for c in LANGS)
    web = f"""  <url>
    <loc>{BASE}/app/</loc>
    <lastmod>2026-12-23</lastmod>
  </url>
"""
    extra = web + group("support") + "\n" + group("privacy") + "\n" + MACHINE_SITEMAP() + "\n" + EVENT_SITEMAP()
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
{urls}
{extra}
</urlset>
"""


import machines_page
MACHINE_WRITE, MACHINE_SITEMAP, MACHINE_PATH, MACHINE_POPULAR = machines_page.make(
    dict(STYLE=STYLE, T=T, LANGS=LANGS, BASE=BASE, APP=APP, esc=esc, path=path))
MACHINES_NAV = {c: machines_page.UI[c]["nav"] for c in LANGS}
import event_page
EVENT_WRITE, EVENT_SITEMAP = event_page.make(
    dict(STYLE=STYLE, T=T, LANGS=LANGS, BASE=BASE, APP=APP, esc=esc, path=path))

if __name__ == "__main__":
    (ROOT / "assets/site.css").write_text(CSS)
    for out in MACHINE_WRITE(ROOT) + EVENT_WRITE(ROOT):
        print("wrote", out)
    for c in LANGS:
        out = ROOT / ("index.html" if c == "en" else f"{c}/index.html")
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(render(c))
        print("wrote", out)
    for c in LANGS:
        for page in ("support", "privacy"):
            out = ROOT / (f"{page}.html" if c == "en" else f"{c}/{page}.html")
            out.write_text(render_legal(c, page))
            print("wrote", out)
    (ROOT / "sitemap.xml").write_text(sitemap())
    print("wrote", ROOT / "sitemap.xml")
