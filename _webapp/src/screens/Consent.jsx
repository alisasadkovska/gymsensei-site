// AI photo consent, shared by the scanners and Plan from a photo.
import { useState } from "react";
import { useApp } from "../App.jsx";
import { Icon, Sheet } from "../ui.jsx";

const CONSENT_KEY = "aiConsent.v1";
export const hasConsent = () => { try { return localStorage.getItem(CONSENT_KEY) === "1"; } catch { return false; } };

/** const [ask, sheet] = useConsent(); ask(fn) runs fn now, or after "Allow". */
export function useConsent() {
  const { t } = useApp();
  const [pending, setPending] = useState(null);
  const ask = (fn) => (hasConsent() ? fn() : setPending(() => fn));
  const sheet = pending && (
    <Sheet onClose={() => setPending(null)}>
      <div className="dialog">
        <Icon name="eye" size={40} style={{ color: "var(--accent)", margin: "8px auto 0" }} />
        <h2>{t("consent.title")}</h2>
        <p>{t("consent.body")}</p>
        <div className="consent-points">
          <div><Icon name="noStore" />{t("consent.point.notStored")}</div>
          <div><Icon name="photo" />{t("consent.point.onlyThis")}</div>
        </div>
        <div className="stack-sm">
          <button className="btn btn-primary" onClick={() => {
            try { localStorage.setItem(CONSENT_KEY, "1"); } catch {}
            const fn = pending; setPending(null); fn();
          }}>{t("consent.allow")}</button>
          <button className="btn btn-tertiary" onClick={() => setPending(null)}>{t("consent.notNow")}</button>
        </div>
      </div>
    </Sheet>
  );
  return [ask, sheet];
}
