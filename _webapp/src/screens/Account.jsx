// Account tab: profile, plan and scans left, language, legal links, sign out, delete.
import { useState } from "react";
import { useApp } from "../App.jsx";
import { LANGS } from "../i18n.js";
import { signOut, deleteAccount, writeUnits } from "../firebase.js";
import { APP_STORE_URL, PAYMENTS_ENABLED, SITE_URL } from "../config.js";
import { clearChats } from "../ai.js";
import { portalURL } from "../paddle.js";
import { Icon, Sheet } from "../ui.jsx";
import { Install } from "./Install.jsx";

export default function AccountScreen() {
  const { t, user, userDoc, isPro, openPaywall, scansLeft, requireSignIn, choice, setLanguage, lang, unit } = useApp();
  const [portalBusy, setPortalBusy] = useState(false);
  const [portalError, setPortalError] = useState(false);
  const plan = userDoc?.webProPlan;
  const day = (ts) => ts?.toDate ? new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(ts.toDate()) : "";
  const proLine = plan === "lifetime" ? t("web.account.lifetime")
    : userDoc?.webProStatus === "past_due" ? t("web.account.paymentIssue")
    : userDoc?.webProCancelsAt ? t("web.account.cancels", day(userDoc.webProCancelsAt))
    : userDoc?.webProStatus === "trialing" ? t("web.account.trial", day(userDoc.webProExpiresAt))
    : t("account.pro.active");
  const manage = async () => {
    setPortalBusy(true); setPortalError(false);
    const tab = window.open("", "_blank"); // opened now so popup blockers allow it
    try { const url = await portalURL(); if (tab) tab.location = url; else location.href = url; }
    catch { tab?.close(); setPortalError(true); }
    setPortalBusy(false);
  };
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const legal = (page) => `${SITE_URL}${lang === "en" ? "" : "/" + lang}/${page}`;

  const doDelete = async () => {
    const uid = user.uid;
    try { await deleteAccount(); clearChats(uid); setConfirmDelete(false); }
    catch (e) {
      setDeleteError(t(e?.code === "auth/requires-recent-login" ? "web.account.delete.recent" : "account.delete.error.title"));
    }
  };

  return (
    <div className="page">
      <div className="page-title"><h1>{t("tab.account")}</h1></div>
      <div className="stack">
        <div className="card row">
          <span style={{ color: user ? "var(--accent)" : "var(--text2)", display: "flex" }}><Icon name="person" size={44} stroke={1.5} /></span>
          <div className="grow">
            <div className="title" style={{ fontSize: 17 }}>{user ? (user.displayName || user.email) : t("account.guest")}</div>
            <div className="sub">{user ? t("web.account.signedin", user.email ?? user.displayName ?? "") : t("account.guest.subtitle")}</div>
          </div>
        </div>
        {!user && <button className="btn btn-primary" onClick={() => requireSignIn()}>{t("web.signin.submit")}</button>}

        {user && (
          <div className="card stack-sm">
            <div className="row">
              <div className="grow">
                <div className="title" style={{ fontSize: 17 }}>{isPro ? "GymSensei PRO" : t("account.plan.free")}</div>
                <div className="sub">{isPro ? proLine : t("account.plan.free.remaining", scansLeft)}</div>
              </div>
              {isPro && <span className="chip chip-accent" style={{ fontWeight: 800 }}>PRO</span>}
            </div>
            {PAYMENTS_ENABLED && !isPro && <button className="btn btn-primary" onClick={() => openPaywall()}><Icon name="crown" size={18} /> {t("account.upgrade.cta")}</button>}
            {isPro && plan !== "lifetime" && userDoc?.webProCustomerId && (
              <button className="btn btn-secondary" disabled={portalBusy} onClick={manage}>{t("account.manage.subscription")}</button>
            )}
            {portalError && <div className="small" style={{ color: "var(--accent)" }}>{t("web.paywall.error")}</div>}
          </div>
        )}

        <div>
          <div className="section-label">{t("account.section.app")}</div>
          <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
            <label className="setting">
              <Icon name="globe" />
              <span className="label">{t("account.language")}</span>
              <select value={choice} onChange={(e) => setLanguage(e.target.value)}>
                <option value="system">{t("account.language.system")}</option>
                {LANGS.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
              </select>
            </label>
            {user && (
              <label className="setting">
                <Icon name="dumbbell" />
                <span className="label">{t("account.units")}</span>
                <select value={unit} onChange={(e) => writeUnits(user.uid, e.target.value)}>
                  <option value="kg">kg</option>
                  <option value="lb">lb</option>
                </select>
              </label>
            )}
            <Install>{(open) => (
              <button className="setting" style={{ width: "100%", textAlign: "left" }} onClick={open}>
                <Icon name="plusCircle" /><span className="label">{t("web.install.title")}</span><Icon name="chevron" size={16} className="chev" />
              </button>
            )}</Install>
            <a className="setting" href={APP_STORE_URL} target="_blank" rel="noopener" style={{ color: "inherit" }}>
              <Icon name="phone" /><span className="label">{t("web.app.iphone")}</span><Icon name="chevron" size={16} className="chev" />
            </a>
          </div>
        </div>

        <div>
          <div className="section-label">{t("account.section.support")}</div>
          <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
            <a className="setting" href={legal("privacy")} target="_blank" rel="noopener" style={{ color: "inherit" }}>
              <Icon name="hand" /><span className="label">{t("paywall.privacy")}</span><Icon name="chevron" size={16} className="chev" />
            </a>
            <a className="setting" href={legal("support")} target="_blank" rel="noopener" style={{ color: "inherit" }}>
              <Icon name="mail" /><span className="label">{t("account.contact")}</span><Icon name="chevron" size={16} className="chev" />
            </a>
          </div>
          <div className="small muted" style={{ margin: "8px 4px 0" }}>{t("web.webapp.note")}</div>
        </div>

        {user && (
          <div className="stack-sm">
            <button className="btn btn-secondary" onClick={() => { clearChats(user.uid); signOut(); }}><Icon name="logout" size={20} /> {t("account.signout")}</button>
            <button className="btn btn-tertiary" style={{ color: "var(--accent)" }} onClick={() => setConfirmDelete(true)}>
              {t("account.delete.button")}
            </button>
          </div>
        )}
      </div>

      {confirmDelete && (
        <Sheet onClose={() => { setConfirmDelete(false); setDeleteError(null); }}>
          <div className="dialog">
            <h2>{t("account.delete.confirm.title")}</h2>
            <p>{t("web.account.delete.message")}</p>
            {deleteError && <p className="error">{deleteError}</p>}
            <div className="stack-sm">
              <button className="btn btn-primary" onClick={doDelete}><Icon name="trash" size={20} /> {t("account.delete.confirm.action")}</button>
              <button className="btn btn-secondary" onClick={() => { setConfirmDelete(false); setDeleteError(null); }}>{t("common.cancel")}</button>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}
