// Plan from a photo: choices → photo → analyzePhysique → plan built from the
// answer. The photo is shown here, sent once, and never stored.
import { useEffect, useRef, useState } from "react";
import { useApp, back } from "../App.jsx";
import { analyzePhoto } from "../ai.js";
import { toPayload } from "../api.js";
import { muscleKey, nameOf } from "../content.js";
import { FITNESS_GOALS, generatePlan, includesCardio, planGoalOf, splitForDays } from "../planner.js";
import { gymName } from "../training.js";
import { Icon, Sheet } from "../ui.jsx";
import { useConsent } from "./Consent.jsx";
import { DaysPicker, DurationPicker, FocusPicker, PageBar, PlanDayCard, Radio, usePlanContent } from "./PlanParts.jsx";

export default function PhotoPlanScreen() {
  const { t, lang, byId, training, userDoc, isPro, scansLeft, openPaywall } = useApp();
  const [goal, setGoal] = useState(userDoc?.fitnessGoal ?? "build_muscle");
  const [days, setDays] = useState(3);
  const [minutes, setMinutes] = useState(60);
  const [focus, setFocus] = useState([]);
  const [gymId, setGymId] = useState(null);
  const [photo, setPhoto] = useState(null);   // object URL
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { emphasis, plan }
  const [error, setError] = useState(null);
  const [full, setFull] = useState(false);
  const [askConsent, consentSheet] = useConsent();
  const fileRef = useRef(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  const usable = training.gyms.filter((g) => !training.isLocked(g));
  const gym = usable.find((g) => g.id === gymId) ?? training.activeGym;
  const content = usePlanContent(gym);

  const analyze = async (file) => {
    setPhoto(URL.createObjectURL(file)); setBusy(true); setResult(null);
    window.scrollTo(0, 0);
    try {
      const image = await toPayload(file, 768, 0.7);
      const r = await analyzePhoto({ image, goal, days, minutes, gymIds: content.gymIds, focus, lang });
      if (!alive.current) return;
      // Your picks lead, in order; Sensei's additions follow.
      const emphasis = [...new Set([...focus, ...r.focus])].slice(0, 5);
      const plan = generatePlan(content, { goal: planGoalOf(goal), daysPerWeek: days, sessionMinutes: minutes,
        split: splitForDays(days, training.splits), emphasis, priorityEquipment: r.equipment,
        cardio: includesCardio(goal), maxDays: training.maxDays, splits: training.splits });
      setResult({ emphasis: { ...r, focus: emphasis }, plan });
    } catch (e) {
      if (!alive.current) return;
      setPhoto(null);
      if (e.kind === "quota") openPaywall("quota");
      else setError(t(`photoplan.error.${["unusable", "declined"].includes(e.kind) ? e.kind : "generic"}`));
    } finally { if (alive.current) setBusy(false); }
  };
  const choose = () => {
    if (!isPro && scansLeft <= 0) { openPaywall("quota"); return; }
    askConsent(() => fileRef.current?.click());
  };

  if (busy) {
    return (
      <div className="photo-analyzing">
        <img src={photo} alt="" />
        <div className="sweep" />
        <div className="status">
          <span className="chip" style={{ background: "var(--accent)", color: "#fff" }}>{t(`goal.${goal}`)}</span>
          <div className="spinner" style={{ margin: 0 }} />
          <div style={{ fontWeight: 600 }}>{t("photoplan.analyzing")}</div>
        </div>
      </div>
    );
  }

  if (result) {
    const { emphasis, plan } = result;
    return (
      <div className="page">
        <PageBar title={t("photoplan.title")} onBack={() => { setResult(null); setPhoto(null); }} />
        <div className="stack">
          <button className="photo-header" onClick={() => setFull(true)} aria-label={t("photoplan.photo.view")}>
            <img src={photo} alt="" />
            <span className="chip" style={{ background: "var(--accent)", color: "#fff" }}>{t(`goal.${goal}`)}</span>
          </button>
          <div className="card stack-sm">
            <h2 className="h2">{t("photoplan.focus")}</h2>
            <div className="chips">{emphasis.focus.map((m) => <span key={m} className="chip chip-accent">{t(muscleKey(m))}</span>)}</div>
            {emphasis.analysis && <div className="muted" style={{ fontSize: 15 }}>{emphasis.analysis}</div>}
            {emphasis.equipment.length > 0 && (
              <>
                <div className="hr" />
                <div className="title" style={{ fontWeight: 600 }}>{t("photoplan.gym.picked")}</div>
                <div className="chips">{emphasis.equipment.map((id) => <span key={id} className="chip">{nameOf(byId[id], lang)}</span>)}</div>
              </>
            )}
            {emphasis.coaching.length > 0 && (
              <>
                <div className="hr" />
                <div className="title" style={{ fontWeight: 600 }}>{t("photoplan.coaching")}</div>
                <ol className="steps">{emphasis.coaching.map((c, i) => <li key={i}><span className="n">{i + 1}</span><span>{c}</span></li>)}</ol>
              </>
            )}
            {emphasis.photoTip && <div className="small muted row" style={{ gap: 8 }}><Icon name="camera" size={16} style={{ flex: "none" }} />{emphasis.photoTip}</div>}
          </div>
          {plan.days.map((d, i) => <PlanDayCard key={d.id} day={d} index={i} />)}
          <button className="btn btn-primary" onClick={() => { training.savePlan(plan); location.replace(`#/plans/p/${plan.id}`); }}>{t("plan.save")}</button>
          <button className="btn btn-tertiary" onClick={() => { setResult(null); setPhoto(null); }}>{t("photoplan.tryAnother")}</button>
        </div>
        {full && <button className="photo-full" onClick={() => setFull(false)} aria-label={t("common.close")}><img src={photo} alt="" /></button>}
      </div>
    );
  }

  const count = content.gymIds.length;
  return (
    <div className="page">
      <PageBar title={t("photoplan.title")} onBack={() => back("/plans")} />
      <div className="stack">
        <div className="dialog" style={{ padding: "4px 8px 0" }}>
          <span className="action-icon" style={{ width: 72, height: 72, margin: "0 auto 12px" }}><Icon name="photoPerson" size={32} /></span>
          <h2>{t("photoplan.headline")}</h2>
          <p style={{ marginBottom: 0 }}>{t("photoplan.body")}</p>
        </div>
        <div className="card">
          <h2 className="h2" style={{ marginBottom: 6 }}>{t("photoplan.goal")}</h2>
          {FITNESS_GOALS.map((g) => <Radio key={g} on={goal === g} onClick={() => setGoal(g)}>{t(`goal.${g}`)}</Radio>)}
          <div className="hint-box">{t(`photoplan.goal.hint.${goal}`)}</div>
        </div>
        <FocusPicker value={focus} onChange={setFocus} subtitle="photoplan.focus.subtitle" />
        <DaysPicker value={days} onChange={setDays} />
        <DurationPicker value={minutes} onChange={setMinutes} />
        <div className="card row">
          <Icon name="dumbbell" style={{ color: "var(--accent)", flex: "none" }} />
          <div className="grow">
            {usable.length > 1
              ? <select className="plain-select" aria-label={t("photoplan.gym.pick")} value={gym?.id} onChange={(e) => setGymId(e.target.value)}>
                  {usable.map((g) => <option key={g.id} value={g.id}>{gymName(g, t)}</option>)}
                </select>
              : <div className="title">{gymName(gym, t)}</div>}
            <div className="sub" style={{ marginTop: 4 }}>{count ? t("photoplan.gym.using", count) : t("photoplan.gym.empty")}</div>
          </div>
        </div>
        <div className="card stack-sm small muted">
          <div className="row"><Icon name="noStore" size={18} style={{ color: "var(--accent)", flex: "none" }} />{t("photoplan.privacy.notStored")}</div>
          <div className="row"><Icon name="person" size={18} style={{ color: "var(--accent)", flex: "none" }} />{t("photoplan.privacy.whatItReads")}</div>
          <div className="row"><Icon name="x" size={18} style={{ color: "var(--accent)", flex: "none" }} />{t("photoplan.privacy.whatItWont")}</div>
        </div>
        <button className="btn btn-primary" onClick={choose}><Icon name="photo" /> {t("photoplan.choose")}</button>
        <div className="caption muted" style={{ textAlign: "center" }}>
          {t("photoplan.tip")}{!isPro && <><br />{t("web.photoplan.cost", scansLeft)}</>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" hidden
               onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) analyze(f); }} />
      </div>
      {consentSheet}
      {error && (
        <Sheet title={t("common.error")} onClose={() => setError(null)} closeLabel={t("common.close")}>
          <p style={{ marginTop: 0 }}>{error}</p>
          <button className="btn btn-secondary" onClick={() => setError(null)}>{t("common.ok")}</button>
        </Sheet>
      )}
    </div>
  );
}
