"""Header and footer shared by every page: home, machines, event, support, privacy."""
import web_app

APP = "https://apps.apple.com/app/id6793186992"
PROVIDER = "122411154"  # App Store Connect provider ID (pt)


def store(campaign):
    """App Store link counted in App Store Connect > Analytics > Campaigns.
    A campaign shows up only after 5 first-time downloads, so keep them few:
    website, webmachines, webnewyear, webapp."""
    return f"{APP}?pt={PROVIDER}&ct={campaign}&mt=8"

GLOBE = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
         'aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>')
GET = {"en": "Get the app", "es": "Descargar", "de": "App laden", "fr": "Télécharger", "uk": "Завантажити"}


def header(code, home, machines, nav_machines, nav_how, nav_support, app, lang_label, lang_menu, esc):
    return f"""  <header class="top">
    <div class="wrap bar">
      <a class="brand" href="{home}">
        <picture>
          <source srcset="/assets/mark-light.png" media="(prefers-color-scheme: light)">
          <img src="/assets/mark-dark.png" alt="" width="32" height="32">
        </picture>
        GymSensei
      </a>
      <nav>
        <a href="{machines}">{esc(nav_machines)}</a>
        <a class="hide-sm" href="{home}#how">{esc(nav_how)}</a>
        <a class="hide-sm" href="{home}support">{esc(nav_support)}</a>
      </nav>
      <details class="lang">
        <summary aria-label="{esc(lang_label)}">{GLOBE} {code.upper()}</summary>
        <ul>
{lang_menu}
        </ul>
      </details>
      <a class="btn sm b-ios" href="{app}">{esc(GET[code])}</a>
      <a class="btn sm b-web" href="{web_app.link(code)}">{esc(web_app.WEB[code]["nav"])}</a>
    </div>
  </header>"""


def footer(code, home, machines, nav_machines, app, t, esc):
    return f"""  <footer>
    <div class="wrap">
      <div class="links">
        <a href="{app}">App Store</a>
        <a href="{web_app.link(code)}">{esc(web_app.WEB[code]["nav"])}</a>
        <a href="{machines}">{esc(nav_machines)}</a>
        <a href="{home}support">{esc(t["f_support"])}</a>
        <a href="{home}privacy">{esc(t["f_privacy"])}</a>
        <a href="mailto:alisasadkovska@gmail.com">{esc(t["f_contact"])}</a>
      </div>
      <div>© 2026 GymSensei · {esc(t["made"])}</div>
    </div>
  </footer>"""
