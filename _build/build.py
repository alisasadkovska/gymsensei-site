#!/usr/bin/env python3
"""Builds the GymSensei landing page in every language.

    python3 build.py <site-root>

Writes the landing page, support.html and privacy.html for every language
(English at the root, others under /<lang>/) and sitemap.xml with hreflang
alternates. Landing copy: strings.py. Support/privacy copy: legal/<page>.<lang>.html.
"""
import html, json, sys
from pathlib import Path
from string import Template
from strings import LANGS, T
import web_app

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
BASE = "https://gymsensei.fitness"
APP = "https://apps.apple.com/app/id6793186992"
STYLE = (Path(__file__).with_name("style.css.txt")).read_text()

STYLE = STYLE.replace("</style>", """
    /* Language menu (resets the FAQ <details> styles) */
    .lang { position: relative; background: none; border: 0; padding: 0; margin: 0; border-radius: 0; }
    .lang summary::after, .lang[open] summary::after { content: none; }
    h2 .red { white-space: nowrap; }
    .lang summary {
      list-style: none; cursor: pointer; display: flex; align-items: center; gap: 6px;
      color: var(--text-2); font-size: .95rem; padding: 4px 10px; border: 1px solid var(--stroke); border-radius: 999px;
    }
    .lang summary::-webkit-details-marker { display: none; }
    .lang summary svg { width: 16px; height: 16px; }
    .lang[open] summary, .lang summary:hover { color: var(--text); }
    .lang ul {
      position: absolute; right: 0; top: calc(100% + 8px); z-index: 10; list-style: none; margin: 0; padding: 6px;
      min-width: 170px; background: var(--surface); border: 1px solid var(--stroke); border-radius: 14px;
      box-shadow: 0 16px 40px -12px rgba(0,0,0,.45);
    }
    .lang li a { display: block; padding: 8px 12px; border-radius: 9px; color: var(--text); text-decoration: none; font-size: .95rem; }
    .lang li a:hover { background: var(--surface-high); }
    .lang li a[aria-current] { color: var(--accent); font-weight: 700; }
    .nav-links { align-items: center; }
    /* Bigger tap targets for footer links on phones */
    @media (max-width: 860px) { footer a { display: inline-block; padding: 10px 0; } }
  </style>""").replace("</style>", web_app.CSS.lstrip("\n"), 1)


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
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#0A0A0B" media="(prefers-color-scheme: dark)">
  <meta name="theme-color" content="#F4F4F6" media="(prefers-color-scheme: light)">
  <meta name="color-scheme" content="dark light">

  <!-- Safari shows an "Open in App Store" banner on iPhone -->
  <meta name="apple-itunes-app" content="app-id=6793186992">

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

  <link rel="icon" href="/favicon.png" type="image/png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">

  <script type="application/ld+json">
$jsonld
  </script>

  $style
</head>
<body>
  <header class="wrap">
    <nav>
      <a class="brand" href="$home">
        <picture>
          <source srcset="/assets/mark-light.png" media="(prefers-color-scheme: light)">
          <img src="/assets/mark-dark.png" alt="" width="32" height="32">
        </picture>
        GymSensei
      </a>
      <div class="nav-links">
        <a href="$machines_url">$nav_machines</a>
        <a class="hide-sm" href="#how">$nav_how</a>
        <a class="hide-sm" href="#pricing">$nav_pricing</a>
        <a class="hide-sm" href="$support_url">$nav_support</a>
        <details class="lang">
          <summary aria-label="$lang_label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>
            $code_upper
          </summary>
          <ul>
$lang_menu
          </ul>
        </details>
      </div>
    </nav>
  </header>

  <main>
    <div class="wrap hero">
      <div>
        <span class="pill">$pill</span>
        <h1>$h1a <span class="red">$h1b</span></h1>
        <p class="lead">$lead</p>
        <div class="btns"><a class="btn b-ios" href="$app">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a1 1 0 0 1 1 1v9.59l3.3-3.3a1 1 0 1 1 1.4 1.42l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.42l3.3 3.3V4a1 1 0 0 1 1-1zM5 19a1 1 0 1 0 0 2h14a1 1 0 1 0 0-2H5z"/></svg>
          $btn
        </a><a class="btn b-web" href="$web_url">$web_btn</a></div>
        <p class="fine">$fine<br>$web_fine</p>
      </div>
      <div class="hero-art">
        <picture>
          <source srcset="/assets/mascot-light.webp" media="(prefers-color-scheme: light)">
          <img src="/assets/mascot-dark.webp" alt="$mascot_alt" width="480" height="480" fetchpriority="high">
        </picture>
      </div>
    </div>

    <section id="how">
      <div class="wrap">
        <div class="section-head">
          <h2>$how_h2a <span class="red">$how_h2b</span></h2>
          <p>$how_sub</p>
        </div>
        <div class="steps">
$steps
        </div>
      </div>
    </section>

    <section aria-label="$shots_label">
      <div class="wrap">
        <div class="shots">
$shots
        </div>
      </div>
    </section>

    <section id="features">
      <div class="wrap">
        <div class="section-head">
          <h2>$feat_h2a <span class="red">$feat_h2b</span></h2>
        </div>
        <div class="grid">
$features
        </div>
      </div>
    </section>

    <section id="pricing">
      <div class="wrap">
        <div class="section-head">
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
            <h3>GymSensei <span class="tag">PRO</span></h3>
            <p class="sub">$pro_sub</p>
            <ul>
$pro_items
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section id="faq">
      <div class="wrap faq">
        <div class="section-head"><h2>$faq_h2</h2></div>
$faq
      </div>
    </section>

    <section>
      <div class="wrap">
        <div class="cta">
          <img class="app-icon" src="/assets/icon-256.png" alt="$icon_alt" width="96" height="96" loading="lazy">
          <h2>$cta_h2a <span class="red">$cta_h2b</span></h2>
          <p class="lead" style="margin:0 auto 26px">$cta_lead</p>
          <div class="btns"><a class="btn b-ios" href="$app">$btn</a><a class="btn b-web" href="$web_url">$web_btn</a></div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap">
      <div>
        <a href="$app">App Store</a>
        <a href="$web_url">$web_nav</a>
        <a href="$machines_url">$nav_machines</a>
        <a href="$support_url">$f_support</a>
        <a href="$privacy_url">$f_privacy</a>
        <a href="mailto:alisasadkovska@gmail.com">$f_contact</a>
      </div>
      <div>© 2026 GymSensei · $made</div>
    </div>
  </footer>
</body>
</html>
""")

ICONS = [
    '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3"/>',
    '<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12"/>',
    '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11l1.5 1.5L13 10M9 16h6"/>',
    '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    '<path d="M3 10 12 4l9 6v10H3zM9 20v-6h6v6"/>',
    '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
]
SHOTS = ["recognized", "session", "workout", "gyms"]
STEP_IMG = ["scan", "learn", "plan"]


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
    steps = "\n".join(f"""          <article class="step">
            <picture>
              <source srcset="/assets/{img}-light.webp" media="(prefers-color-scheme: light)">
              <img src="/assets/{img}-dark.webp" alt="{esc(s['alt'])}" width="480" height="480" loading="lazy">
            </picture>
            <div class="n">{esc(t['step'])} {i + 1}</div>
            <h3>{esc(s['h'])}</h3>
            <p>{esc(s['p'])}</p>
          </article>""" for i, (img, s) in enumerate(zip(STEP_IMG, t["steps"])))
    shots = "\n".join(
        f'          <img src="/assets/{n}.webp" alt="{esc(a)}" width="600" height="1305" loading="lazy">'
        for n, a in zip(SHOTS, t["shots"])
    )
    features = "\n".join(f"""          <div class="card">
            <div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">{icon}</svg></div>
            <h3>{esc(f['h'])}</h3>
            <p>{esc(f['p'])}</p>
          </div>""" for icon, f in zip(ICONS, t["features"]))
    items = lambda xs: "\n".join(f"              <li>{esc(x)}</li>" for x in xs)
    faq = "\n".join(f"""        <details>
          <summary>{esc(q)}</summary>
          <p>{esc(a)}</p>
        </details>""" for q, a in web_faq(code))

    jsonld = json.dumps({
        "@context": "https://schema.org",
        "@type": "MobileApplication",
        "name": "GymSensei: Gym Machine Scanner",
        "url": url(code),
        "inLanguage": code,
        "image": f"{BASE}/assets/icon-512.png",
        "screenshot": [f"{BASE}/assets/{n}.webp" for n in SHOTS],
        "operatingSystem": "iOS 17.6",
        "applicationCategory": "HealthApplication",
        "description": t["json_desc"],
        "downloadUrl": APP,
        "installUrl": APP,
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        "publisher": {"@type": "Organization", "name": "GymSensei", "url": f"{BASE}/",
                      "logo": f"{BASE}/assets/icon-512.png"},
    }, ensure_ascii=False, indent=2).replace("\n", "\n  ")
    jsonld = "  " + jsonld

    return PAGE.substitute(
        e, lang=code, url=url(code), home=path(code), app=APP, style=STYLE,
        alternates=alternates, og_alternates=og_alternates, jsonld=jsonld,
        lang_menu=lang_menu, code_upper=code.upper(), steps=steps, shots=shots,
        features=features, free_items=items(t["free_items"]), pro_items=items(t["pro_items"]),
        faq=faq, support_url=path(code) + "support", privacy_url=path(code) + "privacy",
        web_script=web_app.SCRIPT, web_url=web_app.link(code), web_btn=esc(web_app.WEB[code]["btn"]),
        web_fine=esc(web_app.WEB[code]["fine"]), web_nav=esc(web_app.WEB[code]["nav"]),
        machines_url=MACHINE_PATH(code), nav_machines=esc(MACHINES_NAV[code]),
    )


# ---------------------------------------------------------------- support / privacy
LEGAL_DIR = Path(__file__).with_name("legal")
LEGAL_UI = {
    "en": dict(home="Home", support="Support", privacy="Privacy", privacy_policy="Privacy Policy"),
    "es": dict(home="Inicio", support="Soporte", privacy="Privacidad", privacy_policy="Política de privacidad"),
    "de": dict(home="Startseite", support="Support", privacy="Datenschutz", privacy_policy="Datenschutzerklärung"),
    "fr": dict(home="Accueil", support="Assistance", privacy="Confidentialité", privacy_policy="Politique de confidentialité"),
    "uk": dict(home="Головна", support="Підтримка", privacy="Конфіденційність", privacy_policy="Політика конфіденційності"),
}
LEGAL_MENU_CSS = """
  .lang{position:relative}
  .lang summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:.35rem;
    color:var(--dim);font-size:.88rem;padding:.2rem .65rem;border:1px solid var(--stroke);border-radius:999px}
  .lang summary::-webkit-details-marker{display:none}
  .lang summary svg{width:15px;height:15px}
  .lang[open] summary,.lang summary:hover{color:var(--text)}
  .lang ul{position:absolute;right:0;top:calc(100% + .5rem);z-index:10;list-style:none;margin:0;padding:.35rem;
    min-width:10.5rem;background:var(--surface);border:1px solid var(--stroke);border-radius:.85rem;
    box-shadow:0 16px 40px -12px rgba(0,0,0,.5)}
  .lang li{margin:0}
  .lang li a{display:block;padding:.45rem .75rem;border-radius:.55rem;color:var(--text);text-decoration:none;font-size:.92rem}
  .lang li a:hover{background:var(--stroke)}
  .lang li a[aria-current]{color:var(--accent-hi);font-weight:600}
  nav{align-items:center}
  @media (max-width:520px){nav{gap:.9rem}}
  @media (max-width:380px){nav{gap:.6rem}nav a,.lang summary{font-size:.84rem}.lang summary{padding:.2rem .5rem}}
  .table-scroll{overflow-x:auto}
"""
GLOBE = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
         'aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>')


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
    css = (LEGAL_DIR / f"{page}.css").read_text() + LEGAL_MENU_CSS
    ui = LEGAL_UI[code]
    home = path(code)
    alternates = "\n".join(f'<link rel="alternate" hreflang="{c}" href="{legal_url(c, page)}">' for c in LANGS)
    alternates += f'\n<link rel="alternate" hreflang="x-default" href="{legal_url("en", page)}">'
    menu = "\n".join(
        f'      <li><a href="{path(c)}{page}" hreflang="{c}" lang="{c}"'
        + (' aria-current="page"' if c == code else "") + f'>{esc(T[c]["lang_name"])}</a></li>'
        for c in LANGS)
    other = ("privacy", ui["privacy_policy"]) if page == "support" else ("support", ui["support"])
    return f"""<!DOCTYPE html>
<html lang="{code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="apple-itunes-app" content="app-id=6793186992">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{legal_url(code, page)}">
<script>(function(){{var p=location.pathname,n=p.replace(/\\/index\\.html$/,"/").replace(/\\.html$/,"");if(n!==p)history.replaceState(null,"",n+location.search+location.hash)}})();</script>
{alternates}
<link rel="icon" href="/favicon.png" type="image/png">
<script defer src="/assets/stats.js"></script>
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
{css}</style>
</head>
<body>

<header><div class="wrap bar">
  <a class="brand" href="{home}">GymSensei</a>
  <nav>
    <a href="{home}support">{esc(ui["support"])}</a>
    <a href="{home}privacy">{esc(ui["privacy"])}</a>
    <details class="lang">
      <summary aria-label="{esc(T[code]["lang_label"])}">{GLOBE} {code.upper()}</summary>
      <ul>
{menu}
      </ul>
    </details>
  </nav>
</div></header>

<main class="wrap">
{main}
</main>

<footer class="wrap">
  <a href="{APP}">App Store</a>
  <a href="{home}">{esc(ui["home"])}</a>
  <a href="{home}machines/">{esc(MACHINES_NAV[code])}</a>
  <a href="{home}{other[0]}">{esc(other[1])}</a>
  <a href="mailto:alisasadkovska@gmail.com">alisasadkovska@gmail.com</a>
</footer>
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
MACHINE_WRITE, MACHINE_SITEMAP, MACHINE_PATH = machines_page.make(
    dict(STYLE=STYLE, T=T, LANGS=LANGS, BASE=BASE, APP=APP, esc=esc, path=path))
MACHINES_NAV = {c: machines_page.UI[c]["nav"] for c in LANGS}
import event_page
EVENT_WRITE, EVENT_SITEMAP = event_page.make(
    dict(STYLE=STYLE, T=T, LANGS=LANGS, BASE=BASE, APP=APP, esc=esc, path=path))

if __name__ == "__main__":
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
