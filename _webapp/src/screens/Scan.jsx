// Scan tab: live camera (or an uploaded photo) → recognizeEquipment → results.
import { useCallback, useEffect, useRef, useState } from "react";
import { useApp, go } from "../App.jsx";
import { recognize, toPayload, ScanError } from "../api.js";
import { nameOf } from "../content.js";
import { Heart, Icon, Sheet, Thumb, themedImg } from "../ui.jsx";
import { isConfigured } from "../config.js";
import { Install, InstallTip } from "./Install.jsx";
import { AddToGym } from "./Gyms.jsx";

const CONSENT_KEY = "aiConsent.v1";
const hasConsent = () => { try { return localStorage.getItem(CONSENT_KEY) === "1"; } catch { return false; } };

export default function ScanScreen() {
  const { t, user, requireSignIn, scan, setScan, isPro, scansLeft, openPaywall } = useApp();
  const videoRef = useRef(null);
  const fileRef = useRef(null);
  const streamRef = useRef(null);
  const abortRef = useRef(null);
  const [camera, setCamera] = useState("off"); // off | starting | on | unavailable
  const [analyzing, setAnalyzing] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState(null);      // { message, retry }
  const [consentFor, setConsentFor] = useState(null); // pending photo waiting for consent

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) { setCamera("unavailable"); return; }
    setCamera("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(() => {}); }
      setCamera("on");
    } catch {
      setCamera("unavailable");
    }
  }, []);

  // Start straight away only if the browser already allows the camera, so the
  // permission prompt never appears just from opening the tab.
  useEffect(() => {
    let cancelled = false;
    if (!scan?.imageURL) {
      navigator.permissions?.query({ name: "camera" })
        .then((p) => { if (!cancelled && p.state === "granted") startCamera(); })
        .catch(() => {});
    }
    return () => { cancelled = true; stopCamera(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!analyzing) { setSlow(false); return; }
    const id = setTimeout(() => setSlow(true), 12_000);
    return () => clearTimeout(id);
  }, [analyzing]);

  const run = useCallback(async (base64, imageURL) => {
    setError(null);
    setAnalyzing(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const timeout = setTimeout(() => ctrl.abort("timeout"), 55_000);
    try {
      const res = await recognize(base64, ctrl.signal);
      if (!res.matches.length) {
        setScan({ imageURL, base64, matches: [], lookalikes: [], open: false });
        setError({ message: t("scan.noresult") + (isPro ? "" : "\n\n" + t("scan.notCounted")) });
        return;
      }
      setScan({ imageURL, base64, matches: res.matches, lookalikes: res.lookalikes, open: true });
    } catch (e) {
      if (ctrl.signal.aborted && ctrl.signal.reason !== "timeout") return; // cancelled by the user
      const kind = e instanceof ScanError ? e.kind : ctrl.signal.aborted ? "connection" : "generic";
      if (kind === "quota") { openPaywall("quota"); return; }
      setError({
        message: t(kind === "connection" ? "scan.error.connection" : "scan.error.generic"),
        retry: () => run(base64, imageURL), // same bytes: free if the server already counted it
      });
    } finally {
      clearTimeout(timeout);
      setAnalyzing(false);
      abortRef.current = null;
    }
  }, [t, isPro, setScan, openPaywall]);

  /** A photo is ready: sign in, consent, then send. */
  const submit = useCallback(async (blob) => {
    const imageURL = URL.createObjectURL(blob);
    stopCamera(); setCamera("off");
    setScan({ imageURL, base64: null, matches: [], lookalikes: [], open: false });
    const base64 = await toPayload(blob);
    setScan((s) => ({ ...s, base64 }));
    const go2 = () => (hasConsent() ? run(base64, imageURL) : setConsentFor({ base64, imageURL }));
    if (!user) requireSignIn(go2); else go2();
  }, [user, requireSignIn, run, setScan, stopCamera]);

  const capture = useCallback(() => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    if (!user) { requireSignIn(); return; }
    if (!isPro && scansLeft <= 0) { openPaywall("quota"); return; }
    const c = document.createElement("canvas");
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0);
    c.toBlob((b) => b && submit(b), "image/jpeg", 0.92);
  }, [user, isPro, scansLeft, requireSignIn, submit, openPaywall]);

  const pickFile = () => {
    if (!user) { requireSignIn(() => fileRef.current?.click()); return; }
    if (!isPro && scansLeft <= 0) { openPaywall("quota"); return; }
    fileRef.current?.click();
  };

  const closeReview = () => {
    abortRef.current?.abort();
    if (scan?.imageURL) URL.revokeObjectURL(scan.imageURL);
    setScan(null); setError(null);
    startCamera();
  };

  const reviewing = !!scan?.imageURL;

  return (
    <div className="scan">
      <video ref={videoRef} playsInline muted autoPlay style={{ display: !reviewing && camera === "on" ? "block" : "none" }} />
      {reviewing && <img className="photo" src={scan.imageURL} alt="" />}
      <div className="shade" />

      {!reviewing && camera !== "on" && (
        <div className="center-msg">
          <img src={`${import.meta.env.BASE_URL}img/onboarding-scan-dark.png`} alt="" style={{ width: 150, height: 150 }} />
          {camera === "unavailable"
            ? <p style={{ maxWidth: 320, margin: 0 }}>{t("web.scan.camera.unavailable")}</p>
            : <button className="btn btn-primary" style={{ width: "auto", padding: "13px 26px" }} onClick={startCamera}
                      disabled={camera === "starting"}>
                <Icon name="camera" /> {t("web.scan.start")}
              </button>}
          <Install>{(open) => (
            <button className="ghost-btn" onClick={open}>{t("web.install.title")}</button>
          )}</Install>
          {!isConfigured && <p className="small" style={{ opacity: .7 }}>Firebase web config missing (src/config.js).</p>}
        </div>
      )}
      {!reviewing && camera === "on" && !analyzing && <div className="finder" />}

      <div className="top">
        {reviewing && (
          <button className="round left" onClick={closeReview} aria-label={t("common.close")}><Icon name="x" size={18} /></button>
        )}
        <div className="capsule" style={{ margin: "0 56px" }}>{t(reviewing ? "scan.review.title" : "scan.hint")}</div>
        {reviewing && scan.matches.length > 0 && !scan.open && (
          <button className="round right" onClick={() => setScan({ ...scan, open: true })} aria-label={t("scan.review.showResults")}>
            <Icon name="list" size={18} />
          </button>
        )}
      </div>

      {!analyzing && (
        <div className="controls">
          {user && !isPro && <div className="quota-pill">{t("web.scan.left", scansLeft)}</div>}
          <div className="bar">
            <button className="side-btn" onClick={pickFile} aria-label={t("web.scan.upload")} style={{ justifySelf: "start" }}>
              <Icon name="photo" />
            </button>
            {reviewing ? <span style={{ width: 76 }} /> : (
              <button className="shutter" onClick={camera === "on" ? capture : startCamera} aria-label={t("web.scan.take")}>
                <span />
              </button>
            )}
            <span />
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden
                 onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) submit(f); }} />
        </div>
      )}

      {analyzing && (
        <div className="analyzing">
          <Icon name="eye" size={44} className="eye" />
          <div style={{ fontWeight: 600, fontSize: 17 }}>{t("scan.analyzing")}</div>
          {slow && <div className="small" style={{ maxWidth: 300, textAlign: "center", opacity: .85 }}>{t("network.slow.scan")}</div>}
          <button className="ghost-btn" onClick={() => { abortRef.current?.abort(); }}>{t("common.cancel")}</button>
        </div>
      )}

      {scan?.open && <Results onClose={() => setScan({ ...scan, open: false })} />}

      {error && (
        <Sheet title={t("common.error")} onClose={() => setError(null)} closeLabel={t("common.close")}>
          <p style={{ whiteSpace: "pre-line", marginTop: 0 }}>{error.message}</p>
          <div className="stack-sm">
            {error.retry && <button className="btn btn-primary" onClick={() => { const r = error.retry; setError(null); r(); }}>{t("common.tryAgain")}</button>}
            <button className="btn btn-secondary" onClick={() => setError(null)}>{t("common.ok")}</button>
          </div>
        </Sheet>
      )}


      {consentFor && (
        <Sheet onClose={() => setConsentFor(null)}>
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
                const p = consentFor; setConsentFor(null); run(p.base64, p.imageURL);
              }}>{t("consent.allow")}</button>
              <button className="btn btn-tertiary" onClick={() => setConsentFor(null)}>{t("consent.notNow")}</button>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function confidence(v) {
  return v >= 0.75 ? ["high", "result.conf.high"] : v >= 0.45 ? ["mid", "result.conf.mid"] : ["mid", "result.conf.low"];
}

function Results({ onClose }) {
  const { t, lang, scan, byId, favs, toggleFavorite } = useApp();
  const matches = scan.matches.filter((m) => byId[m.equipment_id]);
  const lookalikes = scan.lookalikes.map((id) => byId[id]).filter(Boolean);
  const open = (id) => go(`/scan/m/${encodeURIComponent(id)}`);
  return (
    <Sheet title={t("result.title")} onClose={onClose} closeLabel={t("common.close")}>
      <div className="stack-sm">
        {matches.map(({ equipment_id: id, confidence: c }) => {
          const e = byId[id]; const [cls, key] = confidence(c);
          return (
            <div key={id} className="row row-card" role="button" tabIndex={0} onClick={() => open(id)}
                 onKeyDown={(ev) => ev.key === "Enter" && open(id)}>
              <Thumb equipment={e} style={{ width: 46, height: 46 }} radius={10} />
              <div className="grow">
                <div className="title">{nameOf(e, lang)}</div>
                <div className="sub">{t(`category.${e.category}`)}</div>
              </div>
              <span className={`badge ${cls}`}>{t(key)}</span>
              <Heart on={favs.includes(id)} onToggle={() => toggleFavorite(id)} size={22}
                     label={t(favs.includes(id) ? "favorites.remove" : "favorites.add")} />
            </div>
          );
        })}
        {lookalikes.length > 0 && <div className="section-label" style={{ marginTop: 14 }}>{t("scan.lookalikes")}</div>}
        {lookalikes.map((e) => (
          <button key={e.equipment_id} className="row row-card" onClick={() => open(e.equipment_id)}>
            <Thumb equipment={e} style={{ width: 40, height: 40 }} radius={10} />
            <div className="grow title">{nameOf(e, lang)}</div>
            <Icon name="chevron" size={16} className="chev" />
          </button>
        ))}
        <AddToGym ids={matches.map((m) => m.equipment_id)} />
        <InstallTip />
      </div>
    </Sheet>
  );
}
