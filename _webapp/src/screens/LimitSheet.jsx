// Free launch: shown when today's free scans are used up (no prices, no PRO).
import { useApp } from "../App.jsx";
import { APP_STORE_URL, FREE_LIMIT } from "../config.js";
import { Icon, Sheet, themedImg } from "../ui.jsx";

export default function LimitSheet({ onClose }) {
  const { t } = useApp();
  return (
    <Sheet onClose={onClose}>
      <div className="dialog">
        <img className="mascot" src={themedImg("paywall-mascot")} alt="" />
        <h2>{t("web.limit.title", FREE_LIMIT)}</h2>
        <p>{t("web.limit.message")}</p>
        <div className="stack-sm">
          <a className="btn btn-primary" href="#/library" onClick={onClose}><Icon name="grid" size={18} /> {t("web.limit.library")}</a>
          <a className="btn btn-secondary" href={APP_STORE_URL} target="_blank" rel="noopener"><Icon name="phone" size={18} /> {t("web.app.iphone")}</a>
        </div>
      </div>
    </Sheet>
  );
}
