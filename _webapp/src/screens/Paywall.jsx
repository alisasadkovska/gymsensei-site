// PRO paywall: four Paddle plans, localized prices, overlay checkout, then
// waits for the webhook to switch PRO on (users/{uid}.webPro, live snapshot).
import { useEffect, useState } from "react";
import { useApp } from "../App.jsx";
import { PADDLE, paddleConfigured, SITE_URL } from "../config.js";
import { PLANS, localizedPrices, onPaddleEvent, openCheckout } from "../paddle.js";
import { Icon, Sheet, Spinner, themedImg } from "../ui.jsx";

const UNIT = { weekly: "week", monthly: "month", yearly: "year" };
const usd = (p) => parseFloat(PADDLE.fallback[p].replace(/[^0-9.]/g, ""));
const SAVE_PCT = Math.round((1 - usd("yearly") / (usd("weekly") * 52)) * 100);
const isDark = () => matchMedia("(prefers-color-scheme: dark)").matches;

export default function Paywall({ reason, onClose }) {
  const { t, lang, user, isPro, requireSignIn } = useApp();
  const legal = (page) => `${SITE_URL}${lang === "en" ? "" : "/" + lang}/${page}/`;
  const [plan, setPlan] = useState("yearly");
  const [prices, setPrices] = useState(PADDLE.fallback);
  const [stage, setStage] = useState("pick"); // pick | opening | activating | active | slow | error
  useEffect(() => { if (paddleConfigured) localizedPrices().then(setPrices).catch(() => {}); }, []);
  useEffect(() => onPaddleEvent((e) => {
    if (e.name === "checkout.completed") setStage("activating");
    if (e.name === "checkout.closed") setStage((s) => (s === "opening" ? "pick" : s));
  }), []);
  useEffect(() => { if (isPro && (stage === "activating" || stage === "slow")) setStage("active"); }, [isPro, stage]);
  useEffect(() => {
    if (stage !== "activating") return;
    const id = setTimeout(() => setStage("slow"), 30_000);
    return () => clearTimeout(id);
  }, [stage]);

  const per = (p) => t("web.paywall.per", t(`web.paywall.unit.${UNIT[p]}`));
  const trial = t("web.paywall.days", PADDLE.trialDays);
  const terms = plan === "lifetime" ? t("paywall.terms.lifetime", prices.lifetime)
    : plan === "yearly" ? t("web.paywall.terms.trial", trial, prices.yearly, t(`web.paywall.unit.${UNIT.yearly}`))
    : t("web.paywall.terms.sub", prices[plan], t(`web.paywall.unit.${UNIT[plan]}`));

  const buy = async () => {
    if (!user) { requireSignIn(undefined, "web.signin.title"); return; }
    setStage("opening");
    try { await openCheckout({ plan, user, lang, dark: isDark() }); }
    catch { setStage("error"); }
  };

  if (stage === "activating" || stage === "active" || stage === "slow") {
    return (
      <Sheet onClose={onClose}>
        <div className="dialog">
          <img className="mascot" src={themedImg("paywall-mascot")} alt="" />
          {stage === "activating" && <><Spinner /><p>{t("web.paywall.activating")}</p></>}
          {stage === "active" && <><h2>{t("paywall.title")}</h2><p>{t("web.paywall.active")}</p></>}
          {stage === "slow" && <p>{t("web.paywall.slow")}</p>}
          <button className="btn btn-primary" onClick={onClose}>{t("common.done")}</button>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet onClose={onClose} closeLabel={t("common.close")}>
      <div className="paywall">
        <img className="mascot" src={themedImg("paywall-mascot")} alt="" />
        <div className="chip chip-accent" style={{ alignSelf: "center" }}><Icon name="crown" size={14} /> {t("paywall.title")}</div>
        <h2>{t(reason === "quota" ? "paywall.headline.quota" : "paywall.headline.default")}</h2>
        <ul className="benefits">
          <li><Icon name="checkFill" size={20} /> {t("paywall.benefit.scans")}</li>
          <li><Icon name="checkFill" size={20} /> {t("web.paywall.benefit.soon")}</li>
          <li><Icon name="checkFill" size={20} /> {t("web.paywall.benefit.indie")}</li>
        </ul>

        <div className="plans" role="radiogroup">
          {PLANS.map((p) => (
            <button key={p} role="radio" aria-checked={plan === p} className={`plan ${plan === p ? "on" : ""}`} onClick={() => setPlan(p)}>
              <span className="radio" />
              <span className="grow" style={{ textAlign: "left" }}>
                <span className="title">{t(p === "monthly" ? "web.paywall.plan.monthly" : `paywall.plan.${p}`)}</span>
                <span className="sub">
                  {p === "yearly" ? t("paywall.option.trial", trial) : p === "lifetime" ? t("paywall.option.lifetime") : per(p)}
                </span>
              </span>
              <span className="price">
                {p === "yearly" && <span className="save">{t("paywall.save")} {SAVE_PCT}%</span>}
                {prices[p]}
              </span>
            </button>
          ))}
        </div>

        {!paddleConfigured ? <div className="small muted" style={{ textAlign: "center" }}>{t("web.paywall.notReady")}</div> : null}
        {stage === "error" && <div className="small" style={{ color: "var(--accent)", textAlign: "center" }}>{t("web.paywall.error")}</div>}
        <button className="btn btn-primary" disabled={!paddleConfigured || stage === "opening"} onClick={buy}>
          {stage === "opening" ? <Spinner /> : t(plan === "yearly" ? "paywall.cta.trial" : "paywall.cta.continue")}
        </button>
        <p className="fine">{terms}</p>
        <p className="fine">{t("web.paywall.reseller")}</p>
        <div className="fine links">
          <a href={legal("terms")} target="_blank" rel="noopener">{t("paywall.terms")}</a>
          <a href={legal("refund")} target="_blank" rel="noopener">{t("web.paywall.refund")}</a>
          <a href={legal("privacy")} target="_blank" rel="noopener">{t("paywall.privacy")}</a>
        </div>
      </div>
    </Sheet>
  );
}
