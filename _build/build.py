#!/usr/bin/env python3
"""Builds the GymSensei landing page in every language.

    python3 build.py <site-root>

Writes <site-root>/index.html (English), <site-root>/<lang>/index.html for the
others, and <site-root>/sitemap.xml with hreflang alternates. Edit the copy in
strings.py; edit the layout here.
"""
import html, json, sys
from pathlib import Path
from string import Template
from strings import LANGS, T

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
  </style>""")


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

  <title>$title</title>
  <meta name="description" content="$description">
  <link rel="canonical" href="$url">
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
        <a class="hide-sm" href="#how">$nav_how</a>
        <a class="hide-sm" href="#pricing">$nav_pricing</a>
        <a class="hide-sm" href="/support.html">$nav_support</a>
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
        <a class="btn" href="$app">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3a1 1 0 0 1 1 1v9.59l3.3-3.3a1 1 0 1 1 1.4 1.42l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.42l3.3 3.3V4a1 1 0 0 1 1-1zM5 19a1 1 0 1 0 0 2h14a1 1 0 1 0 0-2H5z"/></svg>
          $btn
        </a>
        <p class="fine">$fine</p>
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
          <a class="btn" href="$app">$btn</a>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="wrap">
      <div>
        <a href="$app">App Store</a>
        <a href="/support.html">$f_support</a>
        <a href="/privacy.html">$f_privacy</a>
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
        </details>""" for q, a in t["faq"])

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
        faq=faq,
    )


def sitemap():
    alts = "\n".join(f'    <xhtml:link rel="alternate" hreflang="{c}" href="{url(c)}"/>' for c in LANGS)
    alts += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{url("en")}"/>'
    urls = "\n".join(f"""  <url>
    <loc>{url(c)}</loc>
    <lastmod>2026-12-08</lastmod>
{alts}
  </url>""" for c in LANGS)
    extra = "\n".join(f"""  <url>
    <loc>{BASE}/{p}</loc>
    <lastmod>2026-12-08</lastmod>
  </url>""" for p in ("support.html", "privacy.html"))
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
{urls}
{extra}
</urlset>
"""


if __name__ == "__main__":
    for c in LANGS:
        out = ROOT / ("index.html" if c == "en" else f"{c}/index.html")
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(render(c))
        print("wrote", out)
    (ROOT / "sitemap.xml").write_text(sitemap())
    print("wrote", ROOT / "sitemap.xml")
