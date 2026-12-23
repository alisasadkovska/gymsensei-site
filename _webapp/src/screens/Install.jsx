// Add to Home Screen: a button that opens the browser's prompt or the steps.
import { useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "../App.jsx";
import { promptInstall, useInstallMode } from "../install.js";
import { Icon, Sheet } from "../ui.jsx";

const HIDE_KEY = "installTip.hidden";

/** children(open) renders the trigger; nothing is rendered when there's nothing to offer. */
export function Install({ children }) {
  const { t } = useApp();
  const mode = useInstallMode();
  const [steps, setSteps] = useState(null);
  if (!mode && !steps) return null;
  const open = () => (mode === "prompt" ? promptInstall() : setSteps(mode));
  return (
    <>
      {children(open)}
      {steps && createPortal(
        <Sheet title={t("web.install.title")} onClose={() => setSteps(null)} closeLabel={t("common.close")}>
          <ol className="install-steps">
            {(steps === "inapp" ? ["web.install.inapp.1", "web.install.inapp.2"]
              : [1, 2, 3].map((n) => `web.install.${steps}.${n}`)).map((k) => <li key={k}><span>{t(k)}</span></li>)}
          </ol>
          <button className="btn btn-secondary" onClick={() => setSteps(null)}>{t("common.ok")}</button>
        </Sheet>, document.body)}
    </>
  );
}

/** Tip under the scan results. Closing it hides it for good. */
export function InstallTip() {
  const { t } = useApp();
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(HIDE_KEY) === "1"; } catch { return false; } });
  if (hidden) return null;
  return (
    <Install>
      {(open) => (
        <div className="card row install-tip">
          <Icon name="phone" size={24} style={{ color: "var(--accent)", flex: "none" }} />
          <button className="grow" style={{ textAlign: "left" }} onClick={open}>
            <div className="title">{t("web.install.title")}</div>
            <div className="sub">{t("web.install.subtitle")}</div>
          </button>
          <button className="icon-btn" aria-label={t("common.close")}
                  onClick={() => { setHidden(true); try { localStorage.setItem(HIDE_KEY, "1"); } catch {} }}><Icon name="x" size={16} /></button>
        </div>
      )}
    </Install>
  );
}
