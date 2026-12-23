// Plans tab: Plans | Gyms | Workout | History, as on iPhone.
import { useMemo, useState } from "react";
import { useApp } from "../App.jsx";
import { headline } from "../format.js";
import { AUTO_STOP_CHOICES, AUTO_STOP_KEY, autoStopMinutes, duration, kcal, totalSets, totalVolume } from "../workouts.js";
import { Icon } from "../ui.jsx";
import { GymsSection } from "./Gyms.jsx";
import { PlanCard } from "./PlanParts.jsx";
import { ActionCard, DateBadge, SummaryCard } from "./WorkoutParts.jsx";

const SECTIONS = ["plans", "gyms", "workout", "history"];
const SORTS = {
  newest: (w) => w.startedAt, volume: (w) => totalVolume(w), sets: (w) => totalSets(w),
  duration: (w) => duration(w), calories: (w) => kcal(w),
};

export default function PlansScreen() {
  const { t, lang, user, requireSignIn, workouts: W, exercises, training, openPaywall } = useApp();
  const [section, setSection] = useState(() => { try { return localStorage.getItem("plans.section") || "plans"; } catch { return "plans"; } });
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("newest");
  const [autoStop, setAutoStop] = useState(autoStopMinutes);
  const pick = (s) => { setSection(s); try { localStorage.setItem("plans.section", s); } catch {} };

  const shown = useMemo(() => {
    if (W.history.length < 3) return W.history;
    const needle = q.trim().toLocaleLowerCase(lang);
    const list = needle ? W.history.filter((w) =>
      headline(w, lang).toLocaleLowerCase(lang).includes(needle)
      || w.exercises.some((e) => (exercises[e.slug]?.n ?? e.slug).toLocaleLowerCase(lang).includes(needle))) : W.history;
    return [...list].sort((a, b) => SORTS[sort](b) - SORTS[sort](a));
  }, [W.history, q, sort, lang, exercises]);

  const startWorkout = () => (user ? (location.hash = "#/plans/session") : requireSignIn(() => (location.hash = "#/plans/session"), "web.signin.workout"));
  const openPlan = (kind) => {
    const go = () => (training.canCreatePlan ? (location.hash = `#/plans/${kind}`) : openPaywall());
    if (user) go(); else requireSignIn(go, "web.signin.plan");
  };
  const logPast = () => (user ? (location.hash = "#/plans/past") : requireSignIn(() => (location.hash = "#/plans/past"), "web.signin.workout"));

  return (
    <div className="page">
      <div className="page-title"><h1>{t("tab.plans")}</h1></div>
      <div className="segmented" role="tablist">
        {SECTIONS.map((s) => (
          <button key={s} role="tab" aria-selected={section === s} className={section === s ? "on" : ""} onClick={() => pick(s)}>
            {t(`plans.tab.${s}`)}
          </button>
        ))}
      </div>

      <div className="stack" style={{ marginTop: 16 }}>
        {section === "plans" && (
          <>
            <ActionCard icon="wand" title={t("plans.create")} subtitle={t("plans.create.subtitle")} onClick={() => openPlan("new")} />
            <ActionCard icon="photoPerson" title={t("photoplan.entry")} subtitle={t("photoplan.entry.subtitle")} onClick={() => openPlan("photo")} />
            {user && !training.loaded && <div className="spinner" />}
            {(!user || (training.loaded && !training.plans.length)) && <div className="card muted small">{t("plans.empty")}</div>}
            <div className="workout-grid">{training.plans.map((p) => <PlanCard key={p.id} plan={p} />)}</div>
          </>
        )}

        {section === "gyms" && <GymsSection />}

        {section === "workout" && (
          <>
            {W.active ? (
              <a className="card active-card" href="#/plans/session" style={{ color: "inherit" }}>
                <div className="row">
                  <DateBadge ms={W.active.startedAt} />
                  <div className="grow">
                    <div className="chip chip-accent" style={{ marginBottom: 4 }}>{t("plans.active")}</div>
                    <div className="w-title">{headline(W.active, lang)}</div>
                  </div>
                  <span className="btn btn-primary" style={{ width: "auto", padding: "10px 16px", fontSize: 15 }}>{t("plans.continue")}</span>
                </div>
              </a>
            ) : (
              <ActionCard icon="plus" title={t("plans.start")} subtitle={t("plans.start.subtitle")} onClick={startWorkout} />
            )}
            <ActionCard icon="history" title={t("workout.past.entry")} subtitle={t("workout.past.entry.subtitle")} onClick={logPast} />
            <div className="card row">
              <span className="action-icon" style={{ background: "var(--surface-high)", color: "var(--text2)" }}><Icon name="timer" /></span>
              <div className="grow">
                <div className="title">{t("account.autoStop")}</div>
                <div className="sub">{t("workout.autoStop.subtitle")}</div>
              </div>
              <select className="plain-select" value={autoStop} onChange={(e) => {
                setAutoStop(+e.target.value); try { localStorage.setItem(AUTO_STOP_KEY, e.target.value); } catch {}
              }}>
                {AUTO_STOP_CHOICES.map((m) => <option key={m} value={m}>{m ? t("workout.autoStop.minutes", m) : t("workout.autoStop.never")}</option>)}
              </select>
            </div>
            {!user && <div className="small muted" style={{ margin: "0 4px" }}>{t("web.workout.signin")}</div>}
            {W.history[0] && (
              <div className="stack-sm">
                <h2 className="h2">{t("workout.last")}</h2>
                <SummaryCard w={W.history[0]} href={`#/plans/w/${W.history[0].id}`} />
              </div>
            )}
          </>
        )}

        {section === "history" && (
          <>
            {user && !W.loaded && <div className="spinner" />}
            {(!user || (W.loaded && !W.history.length)) && <div className="card muted">{t("plans.history.empty")}</div>}
            {W.history.length >= 3 && (
              <div className="row" style={{ gap: 8 }}>
                <label className="search grow">
                  <Icon name="search" size={18} />
                  <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("history.search.prompt")} />
                </label>
                <select className="plain-select chip" value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("history.sort.title")}>
                  {Object.keys(SORTS).map((s) => <option key={s} value={s}>{t(`history.sort.${s}`)}</option>)}
                </select>
              </div>
            )}
            {W.history.length >= 3 && !shown.length && <div className="card muted">{t("history.search.empty")}</div>}
            <div className="workout-grid">
              {shown.map((w) => <SummaryCard key={w.id} w={w} href={`#/plans/w/${w.id}`} />)}
            </div>
          </>
        )}
      </div>

    </div>
  );
}
