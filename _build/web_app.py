"""Links from the site to the web app (/app/). Used by build.py and machines_page.py.

iPhone visitors see the App Store button first. On Android the web button
takes the lead, because the iPhone app can't be installed there.
"""
WEB = {
    "en": dict(btn="Scan in your browser", nav="Web app",
               fine="Android or computer? Use the web version: 3 free scans a day, nothing to install.",
               faq=("Is there an Android version?", "Yes, as a web app. Open gymsensei.fitness/app in Chrome or any modern browser to scan machines, build a workout plan and log workouts. It's free with 3 scans a day, and you sign in with Google or email. Add it to your home screen and it opens like an app."),
               device="iPhone with iOS 17.6 or later, or the web version in any modern browser."),
    "es": dict(btn="Escanear en el navegador", nav="App web",
               fine="¿Android u ordenador? Usa la versión web: 3 escaneos gratis al día, sin instalar nada.",
               faq=("¿Hay versión para Android?", "Sí, como app web. Abre gymsensei.fitness/app en Chrome o en cualquier navegador moderno para escanear máquinas, crear un plan y registrar entrenamientos. Es gratis con 3 escaneos al día e inicias sesión con Google o correo. Añádela a la pantalla de inicio y se abre como una app."),
               device="iPhone con iOS 17.6 o posterior, o la versión web en cualquier navegador moderno."),
    "de": dict(btn="Im Browser scannen", nav="Web-App",
               fine="Android oder Computer? Nutze die Web-Version: 3 Gratis-Scans pro Tag, ohne Installation.",
               faq=("Gibt es eine Android-Version?", "Ja, als Web-App. Öffne gymsensei.fitness/app in Chrome oder einem anderen modernen Browser, um Geräte zu scannen, einen Trainingsplan zu erstellen und Workouts zu speichern. Kostenlos mit 3 Scans pro Tag, Anmeldung mit Google oder E-Mail. Auf dem Startbildschirm öffnet sie sich wie eine App."),
               device="iPhone mit iOS 17.6 oder neuer, oder die Web-Version in jedem modernen Browser."),
    "fr": dict(btn="Scanner dans le navigateur", nav="App web",
               fine="Android ou ordinateur\u00a0? Utilisez la version web\u00a0: 3 scans gratuits par jour, rien à installer.",
               faq=("Existe-t-il une version Android\u00a0?", "Oui, sous forme d’app web. Ouvrez gymsensei.fitness/app dans Chrome ou tout navigateur récent pour scanner les machines, créer un programme et enregistrer vos séances. C’est gratuit avec 3 scans par jour, et vous vous connectez avec Google ou par e-mail. Ajoutez-la à l’écran d’accueil et elle s’ouvre comme une app."),
               device="iPhone avec iOS 17.6 ou version ultérieure, ou la version web dans tout navigateur récent."),
    "uk": dict(btn="Сканувати в браузері", nav="Вебверсія",
               fine="Android або комп’ютер? Відкрий вебверсію: 3 безкоштовні сканування на день, нічого не треба встановлювати.",
               faq=("Чи є версія для Android?", "Так, як вебзастосунок. Відкрий gymsensei.fitness/app у Chrome або іншому сучасному браузері, щоб сканувати тренажери, складати план і записувати тренування. Безкоштовно, 3 сканування на день, вхід через Google або пошту. Додай її на головний екран, і вона відкриватиметься як застосунок."),
               device="iPhone з iOS 17.6 або новішою, або вебверсія в будь-якому сучасному браузері."),
}

CSS = """
    /* App Store + web app buttons; Android puts the web app first */
    .btns { display: flex; flex-wrap: wrap; gap: 12px; }
    .cta .btns { justify-content: center; }
    .btn.b-web, .android .btn.b-ios { background: var(--surface-high); color: var(--text); box-shadow: none; border: 1px solid var(--stroke); }
    .btn.b-web:hover, .android .btn.b-ios:hover { background: var(--stroke); }
    .android .btn.b-web { background: var(--accent); color: #fff; border-color: transparent; order: -1; }
    .android .btn.b-web:hover { background: var(--accent-pressed); }
    @media (max-width: 860px) { .wrap.hero { padding-left: 20px; padding-right: 20px; } }
    @media (max-width: 520px) { .btns .btn { width: 100%; justify-content: center; } }
  </style>"""

SCRIPT = '<script>if(/Android/i.test(navigator.userAgent))document.documentElement.classList.add("android")</script>\n  <script defer src="/assets/stats.js"></script>'


def link(code):
    return f"/app/?lang={code}#/scan"


def buttons(code, ios_href, ios_label, esc, icon=""):
    return (f'<div class="btns"><a class="btn b-ios" href="{ios_href}">{icon}{ios_label}</a>'
            f'<a class="btn b-web" href="{link(code)}">{esc(WEB[code]["btn"])}</a></div>')
