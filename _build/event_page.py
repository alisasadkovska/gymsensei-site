"""New Year challenge page: /new-year and /<lang>/new-year.

It's the In-App Event's deep link. With GymSensei 1.1.5+ installed the link
opens the app (universal link, see /.well-known/apple-app-site-association);
otherwise Safari shows this page, whose smart banner opens or installs it.
"""
import json
from pathlib import Path
import web_app
from machines_page import PAGE, CSS, UI as MUI

SLUG = "new-year"
UPDATED = "2026-12-16"

COPY = {
"en": dict(
    title="New Year Gym Kickstart 2027: 4-Week Beginner Challenge | GymSensei",
    description="Build your gym habit in January: 3 workouts a week for 4 weeks. Scan your gym's machines, get a plan built around them and log every set with GymSensei.",
    pill="1–31 January 2027", h1a="New Year Gym", h1b="Kickstart",
    lead="Four weeks, three workouts a week. Scan the machines in your gym, get a plan built around them and log every set as you go.",
    how_h="How the challenge works",
    steps=[("Scan your gym", "Point your iPhone at any machine. GymSensei names it and shows how to set it up and use it."),
           ("Get your plan", "Pick your goal and days. Sensei builds a plan from the machines your gym actually has."),
           ("Train 3× a week", "12 workouts in January. Log sets and weights as you go and watch your progress grow.")],
    rules_h="The challenge",
    rules=["Dates: 1–31 January 2027", "Goal: 3 workouts a week, 12 in total", "Track it: workouts, sets and volume in Progress",
           "Free to join. Scanning is free (3 a day), PRO unlocks unlimited scans"],
    cta_h="Start 2027 strong", cta_p="Download GymSensei and do your first workout of the challenge today.",
    btn="Join the challenge", alt="GymSensei mascot celebrating the New Year"),
"de": dict(
    title="Neujahrs-Gym-Kickstart 2027: 4-Wochen-Challenge | GymSensei",
    description="Bau dir im Januar eine Gym-Routine auf: 3 Trainings pro Woche, 4 Wochen lang. Scanne die Geräte, hol dir einen passenden Plan und trag jeden Satz in GymSensei ein.",
    pill="1.–31. Januar 2027", h1a="Neujahrs-Gym-", h1b="Kickstart",
    lead="Vier Wochen, drei Trainings pro Woche. Scanne die Geräte in deinem Gym, hol dir einen Plan dafür und trag jeden Satz ein.",
    how_h="So funktioniert die Challenge",
    steps=[("Scanne dein Gym", "Richte dein iPhone auf ein Gerät. GymSensei erkennt es und zeigt dir Einstellung und Ausführung."),
           ("Hol dir deinen Plan", "Wähle Ziel und Tage. Sensei baut einen Plan aus den Geräten, die dein Gym wirklich hat."),
           ("3-mal pro Woche", "12 Trainings im Januar. Trag Sätze und Gewichte ein und sieh deinen Fortschritt wachsen.")],
    rules_h="Die Challenge",
    rules=["Zeitraum: 1.–31. Januar 2027", "Ziel: 3 Trainings pro Woche, insgesamt 12", "Fortschritt: Trainings, Sätze und Volumen unter Fortschritt",
           "Kostenlos mitmachen. Scannen ist gratis (3 pro Tag), PRO bietet unbegrenzte Scans"],
    cta_h="Starte stark ins Jahr 2027", cta_p="Lade GymSensei und mach heute dein erstes Training der Challenge.",
    btn="Bei der Challenge mitmachen", alt="GymSensei-Maskottchen feiert Neujahr"),
"es": dict(
    title="Reto gym de Año Nuevo 2027: 4 semanas para empezar | GymSensei",
    description="Crea tu hábito de gimnasio en enero: 3 entrenos por semana durante 4 semanas. Escanea las máquinas, consigue un plan con ellas y anota cada serie en GymSensei.",
    pill="1–31 de enero de 2027", h1a="Reto gym de", h1b="Año Nuevo",
    lead="Cuatro semanas, tres entrenos por semana. Escanea las máquinas de tu gimnasio, consigue un plan hecho con ellas y anota cada serie.",
    how_h="Cómo funciona el reto",
    steps=[("Escanea tu gym", "Apunta tu iPhone a cualquier máquina. GymSensei te dice qué es y cómo ajustarla y usarla."),
           ("Consigue tu plan", "Elige objetivo y días. Sensei crea un plan con las máquinas que tiene tu gimnasio."),
           ("Entrena 3 veces por semana", "12 entrenos en enero. Anota series y pesos y mira cómo crece tu progreso.")],
    rules_h="El reto",
    rules=["Fechas: del 1 al 31 de enero de 2027", "Objetivo: 3 entrenos por semana, 12 en total", "Seguimiento: entrenos, series y volumen en Progreso",
           "Participar es gratis. Escanear es gratis (3 al día) y PRO da escaneos ilimitados"],
    cta_h="Empieza 2027 con fuerza", cta_p="Descarga GymSensei y haz hoy tu primer entreno del reto.",
    btn="Únete al reto", alt="Mascota de GymSensei celebrando el Año Nuevo"),
"fr": dict(
    title="Défi salle du Nouvel An 2027 : 4 semaines pour démarrer | GymSensei",
    description="Prenez l'habitude de la salle en janvier : 3 séances par semaine pendant 4 semaines. Scannez les machines, obtenez un programme adapté et notez chaque série dans GymSensei.",
    pill="1er–31 janvier 2027", h1a="Défi salle du", h1b="Nouvel An",
    lead="Quatre semaines, trois séances par semaine. Scannez les machines de votre salle, obtenez un programme construit autour d'elles et notez chaque série.",
    how_h="Comment fonctionne le défi",
    steps=[("Scannez votre salle", "Pointez votre iPhone vers une machine. GymSensei la reconnaît et montre comment la régler et l'utiliser."),
           ("Obtenez votre programme", "Choisissez objectif et jours. Sensei crée un programme avec les machines de votre salle."),
           ("3 séances par semaine", "12 séances en janvier. Notez séries et charges et suivez votre progression.")],
    rules_h="Le défi",
    rules=["Dates : du 1er au 31 janvier 2027", "Objectif : 3 séances par semaine, 12 au total", "Suivi : séances, séries et volume dans Progression",
           "Participation gratuite. Le scan est gratuit (3 par jour), PRO offre des scans illimités"],
    cta_h="Commencez 2027 en force", cta_p="Téléchargez GymSensei et faites aujourd'hui votre première séance du défi.",
    btn="Rejoindre le défi", alt="La mascotte GymSensei fête le Nouvel An"),
"uk": dict(
    title="Новорічний старт у залі 2027: челендж на 4 тижні | GymSensei",
    description="Сформуй звичку ходити в зал у січні: 3 тренування на тиждень протягом 4 тижнів. Скануй тренажери, отримай план під них і записуй кожен підхід у GymSensei.",
    pill="1–31 січня 2027", h1a="Новорічний старт", h1b="у залі",
    lead="Чотири тижні, три тренування на тиждень. Скануй тренажери свого залу, отримай план під них і записуй кожен підхід.",
    how_h="Як працює челендж",
    steps=[("Скануй свій зал", "Наведи iPhone на будь-який тренажер. GymSensei впізнає його й покаже, як налаштувати й користуватися."),
           ("Отримай план", "Обери ціль і дні. Sensei складе план із тренажерів, які справді є у твоєму залі."),
           ("Тренуйся 3 рази на тиждень", "12 тренувань у січні. Записуй підходи й ваги та стеж, як росте прогрес.")],
    rules_h="Челендж",
    rules=["Дати: 1–31 січня 2027", "Ціль: 3 тренування на тиждень, 12 загалом", "Прогрес: тренування, підходи й обсяг у розділі «Прогрес»",
           "Участь безкоштовна. Сканування безкоштовне (3 на день), PRO — без обмежень"],
    cta_h="Почни 2027 потужно", cta_p="Завантаж GymSensei й проведи перше тренування челенджу вже сьогодні.",
    btn="Долучитися до челенджу", alt="Маскот GymSensei святкує Новий рік"),
}

EXTRA_CSS = """
    .ny-hero { text-align: center; padding: 24px 0 8px; }
    .ny-hero img { width: 220px; height: 220px; margin: 0 auto 8px; }
    .ny-hero .lead { margin: 0 auto 26px; }
    .rules { list-style: none; margin: 0 auto; padding: 0; max-width: 640px; display: grid; gap: 10px; }
    .rules li { display: flex; gap: 12px; align-items: flex-start; background: var(--surface); border: 1px solid var(--stroke); border-radius: var(--radius); padding: 14px 16px; }
    .rules li::before { content: "✓"; color: var(--success); font-weight: 800; }
    @media (max-width: 520px) { .ny-hero img { width: 170px; height: 170px; } }
  </style>"""


def make(ctx):
    T, LANGS, BASE, APP, esc, path = (ctx[k] for k in ("T", "LANGS", "BASE", "APP", "esc", "path"))
    style = ctx["STYLE"].replace("\n  </style>", CSS.replace("\n  </style>", EXTRA_CSS), 1)

    def page_path(code):
        return f"{path(code)}{SLUG}"

    def page_url(code):
        return BASE + page_path(code)

    def render(code):
        c, t, u = COPY[code], T[code], MUI[code]
        app = f"{APP}?pt=&ct=web_newyear_{code}"
        imgs = ["scan", "plan", "learn"]
        steps = "\n".join(f"""          <article class="step">
            <picture>
              <source srcset="/assets/{img}-light.webp" media="(prefers-color-scheme: light)">
              <img src="/assets/{img}-dark.webp" alt="" width="480" height="480" loading="lazy">
            </picture>
            <div class="n">{i + 1}</div>
            <h3>{esc(h)}</h3>
            <p>{esc(p)}</p>
          </article>""" for i, (img, (h, p)) in enumerate(zip(imgs, c["steps"])))
        rules = "\n".join(f"        <li>{esc(r)}</li>" for r in c["rules"])
        body = f"""    <div class="ny-hero">
      <picture>
        <source srcset="/assets/mascot-light.webp" media="(prefers-color-scheme: light)">
        <img src="/assets/mascot-dark.webp" alt="{esc(c['alt'])}" width="480" height="480" fetchpriority="high">
      </picture>
      <span class="pill">{esc(c['pill'])}</span>
      <h1>{esc(c['h1a'])} <span class="red">{esc(c['h1b'])}</span></h1>
      <p class="lead">{esc(c['lead'])}</p>
      <a class="btn" href="{app}">{esc(c['btn'])}</a>
    </div>

    <section>
      <div class="section-head"><h2>{esc(c['how_h'])}</h2></div>
      <div class="steps">
{steps}
      </div>
    </section>

    <section class="m-sec">
      <div class="section-head"><h2>{esc(c['rules_h'])}</h2></div>
      <ul class="rules">
{rules}
      </ul>
    </section>

    <section class="m-sec">
      <div class="cta">
        <img class="app-icon" src="/assets/icon-256.png" alt="GymSensei" width="96" height="96" loading="lazy">
        <h2>{esc(c['cta_h'])}</h2>
        <p class="lead" style="margin:0 auto 26px">{esc(c['cta_p'])}</p>
        <a class="btn" href="{app}">{esc(c['btn'])}</a>
      </div>
    </section>"""
        alt = "\n".join(f'  <link rel="alternate" hreflang="{x}" href="{page_url(x)}">' for x in LANGS)
        alt += f'\n  <link rel="alternate" hreflang="x-default" href="{page_url("en")}">'
        og_alt = "\n".join(f'  <meta property="og:locale:alternate" content="{T[x]["og_locale"]}">' for x in LANGS if x != code)
        menu = "\n".join(
            f'            <li><a href="{page_path(x)}" hreflang="{x}" lang="{x}"'
            + (' aria-current="page"' if x == code else "") + f'>{esc(T[x]["lang_name"])}</a></li>'
            for x in LANGS)
        jsonld = {"@context": "https://schema.org", "@type": "Event", "name": c["h1a"] + " " + c["h1b"],
                  "description": c["description"], "url": page_url(code), "inLanguage": code,
                  "startDate": "2027-01-01", "endDate": "2027-01-31",
                  "eventAttendanceMode": "https://schema.org/OnlineEventAttendanceMode",
                  "eventStatus": "https://schema.org/EventScheduled",
                  "location": {"@type": "VirtualLocation", "url": page_url(code)},
                  "image": f"{BASE}/og.png",
                  "organizer": {"@type": "Organization", "name": "GymSensei", "url": f"{BASE}/"},
                  "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD", "url": APP,
                             "availability": "https://schema.org/InStock"}}
        html = PAGE.format(
            web_script=web_app.SCRIPT, web_url=web_app.link(code), web_nav=esc(web_app.WEB[code]["nav"]),
            lang=code, title=esc(c["title"]), description=esc(c["description"]), url=page_url(code),
            alternates=alt, og_alternates=og_alt, og_locale=t["og_locale"], og_type="website",
            image=f"{BASE}/og.png", media=BASE, jsonld="  " + json.dumps(jsonld, ensure_ascii=False, indent=2).replace("\n", "\n  "),
            style=style, home=path(code), machines=f"{path(code)}machines/", nav=esc(u["nav"]),
            nav_support=esc(t["nav_support"]), lang_label=esc(t["lang_label"]), code_upper=code.upper(),
            lang_menu=menu, body=body, app=APP, f_support=esc(t["f_support"]),
            f_privacy=esc(t["f_privacy"]), f_contact=esc(t["f_contact"]), made=esc(t["made"]))
        # Safari's banner shows "Open" when the app is installed and hands it this URL.
        return html.replace('content="app-id=6793186992"',
                            f'content="app-id=6793186992, app-argument={page_url(code)}"', 1)

    def write(root):
        out = []
        for code in LANGS:
            f = Path(root) / (f"{SLUG}.html" if code == "en" else f"{code}/{SLUG}.html")
            f.write_text(render(code))
            out.append(f)
        return out

    def sitemap_urls():
        a = "\n".join(f'    <xhtml:link rel="alternate" hreflang="{x}" href="{page_url(x)}"/>' for x in LANGS)
        a += f'\n    <xhtml:link rel="alternate" hreflang="x-default" href="{page_url("en")}"/>'
        return "\n".join(f"""  <url>
    <loc>{page_url(x)}</loc>
    <lastmod>{UPDATED}</lastmod>
{a}
  </url>""" for x in LANGS)

    return write, sitemap_urls
