// Sign-in sheet: Google, or email + password (create account / reset).
import { useState } from "react";
import { useApp } from "../App.jsx";
import { signInGoogle, signInEmail, createEmail, resetPassword } from "../firebase.js";
import { isConfigured } from "../config.js";
import { Icon, Sheet, themedImg } from "../ui.jsx";

const ERRORS = {
  "auth/weak-password": "web.error.weakPassword",
  "auth/email-already-in-use": "web.error.emailInUse",
  "auth/account-exists-with-different-credential": "web.error.otherMethod",
};

function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
    </svg>
  );
}

export default function SignInSheet({ onClose, onDone, title }) {
  const { t } = useApp();
  const [mode, setMode] = useState("signin"); // signin | create
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const fail = (e) => setError(t(ERRORS[e?.code] ?? "web.error.signin"));
  const google = async () => {
    setBusy(true); setError(null);
    try { await signInGoogle(); onDone(); } catch (e) { if (e?.code !== "auth/popup-closed-by-user") fail(e); }
    finally { setBusy(false); }
  };
  const submit = async (ev) => {
    ev.preventDefault();
    setBusy(true); setError(null); setNotice(null);
    try {
      await (mode === "create" ? createEmail(email.trim(), password) : signInEmail(email.trim(), password));
      onDone();
    } catch (e) { fail(e); } finally { setBusy(false); }
  };
  const forgot = async () => {
    if (!email.trim()) { setError(t("web.error.signin")); return; }
    try { await resetPassword(email.trim()); setNotice(t("web.signin.resetSent")); setError(null); } catch (e) { fail(e); }
  };

  return (
    <Sheet onClose={onClose}>
      <div className="dialog">
        <img src={themedImg("sensei-mark")} alt="" style={{ width: 48, height: 48, margin: "4px auto 0" }} />
        <h2>{t(title ?? "web.signin.title")}</h2>
        <p>{t("web.signin.subtitle")}</p>
      </div>
      {!isConfigured ? (
        <p className="error">Firebase web config missing: add it in src/config.js.</p>
      ) : (
        <div className="stack-sm">
          <button className="btn google" onClick={google} disabled={busy}><GoogleLogo /> {t("web.signin.google")}</button>
          <div className="divider">{t("web.signin.or")}</div>
          <form className="stack-sm" onSubmit={submit}>
            <input className="field" type="email" autoComplete="email" required placeholder={t("web.signin.email")}
                   value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="field" type="password" required minLength={6}
                   autoComplete={mode === "create" ? "new-password" : "current-password"}
                   placeholder={t("web.signin.password")} value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <div className="error" role="alert">{error}</div>}
            {notice && <div className="small muted">{notice}</div>}
            <button className="btn btn-primary" type="submit" disabled={busy}>
              <Icon name="mail" size={20} /> {t(mode === "create" ? "web.signin.create" : "web.signin.submit")}
            </button>
          </form>
          <button className="btn btn-tertiary" onClick={() => { setMode(mode === "create" ? "signin" : "create"); setError(null); }}>
            {t(mode === "create" ? "web.signin.toggleSignin" : "web.signin.toggleCreate")}
          </button>
          {mode === "signin" && <button className="btn btn-tertiary" style={{ paddingTop: 0 }} onClick={forgot}>{t("web.signin.forgot")}</button>}
        </div>
      )}
    </Sheet>
  );
}
