// Create a plan, and a saved plan with its days.
import { useEffect, useRef, useState } from "react";
import { useApp, back } from "../App.jsx";
import { generatePlan, includesCardio, planGoalOf, PLAN_GOALS, SPLITS, SPLIT_MIN_DAYS, swapExercise } from "../planner.js";
import { gymName } from "../training.js";
import { Icon, Sheet } from "../ui.jsx";
import { DaysPicker, DurationPicker, FocusPicker, PageBar, PlanDayCard, planTitle, Radio, usePlanContent } from "./PlanParts.jsx";
import { Stat } from "./WorkoutParts.jsx";

export function PlanBuilderScreen() {
  const { t, training, userDoc, openPaywall } = useApp();
  const content = usePlanContent();
  const fitness = userDoc?.fitnessGoal ?? "build_muscle";
  const [goal, setGoal] = useState(planGoalOf(fitness));
  const [days, setDaysRaw] = useState(3);
  const [minutes, setMinutes] = useState(60);
  const [split, setSplit] = useState("full_body");
  const [focus, setFocus] = useState([]);
  const [plan, setPlan] = useState(null);
  const resultRef = useRef(null);
  const setDays = (d) => { setDaysRaw(d); if (SPLIT_MIN_DAYS[split] > d) setSplit("full_body"); };
  // A plan shown below always matches the choices above it.
  useEffect(() => setPlan(null), [goal, days, minutes, split, focus]);
  const generate = () => {
    setPlan(generatePlan(content, { goal, daysPerWeek: days, sessionMinutes: minutes, split, emphasis: focus,
      cardio: includesCardio(fitness), maxDays: training.maxDays, splits: training.splits }));
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const count = content.gymIds.length;
  return (
    <div className="page">
      <PageBar title={t("plan.builder.title")} onBack={() => back("/plans")} />
      <div className="stack">
        <div className="card row">
          <Icon name="dumbbell" style={{ color: "var(--accent)", flex: "none" }} />
          <div className="grow">
            <div className="title">{t("plan.builder.basedOn")}{training.activeGym ? `: ${gymName(training.activeGym, t)}` : ""}</div>
            <div className="sub">{count ? t("plan.builder.gymCount", count) : t("plan.builder.noGym")}</div>
          </div>
        </div>
        <div className="card stack-sm">
          <h2 className="h2">{t("plan.builder.goal")}</h2>
          <div className="segmented">
            {PLAN_GOALS.map((g) => <button key={g} className={goal === g ? "on" : ""} aria-pressed={goal === g} onClick={() => setGoal(g)}>{t(`plan.goal.${g}`)}</button>)}
          </div>
        </div>
        <FocusPicker value={focus} onChange={setFocus} />
        <DaysPicker value={days} onChange={setDays} />
        <DurationPicker value={minutes} onChange={setMinutes} />
        <div className="card">
          <h2 className="h2" style={{ marginBottom: 6 }}>{t("plan.builder.split")}</h2>
          {SPLITS.map((s) => {
            const locked = !training.splits.includes(s);
            return <Radio key={s} on={split === s} locked={locked} disabled={SPLIT_MIN_DAYS[s] > days}
                          onClick={() => (locked ? openPaywall() : setSplit(s))}>{t(`plan.split.${s}`)}</Radio>;
          })}
        </div>
        {!plan && <button className="btn btn-primary" onClick={generate}><Icon name="wand" /> {t("plan.builder.generate")}</button>}
        {plan && (
          <div className="stack" ref={resultRef} style={{ scrollMarginTop: 12 }}>
            {plan.days.map((d, i) => <PlanDayCard key={d.id} day={d} index={i} />)}
            <button className="btn btn-primary" onClick={() => { training.savePlan(plan); location.replace(`#/plans/p/${plan.id}`); }}>{t("plan.save")}</button>
          </div>
        )}
      </div>
    </div>
  );
}

export function PlanDetailScreen({ id }) {
  const { t, training } = useApp();
  const content = usePlanContent();
  const [confirm, setConfirm] = useState(false);
  const plan = training.plans.find((p) => p.id === id);
  if (!plan) {
    return <div className="page"><PageBar title="" onBack={() => back("/plans")} />{training.loaded ? <div className="empty"><h3>404</h3></div> : <div className="spinner" />}</div>;
  }
  return (
    <div className="page">
      <PageBar title={planTitle(plan, t)} onBack={() => back("/plans")}
               right={<button className="icon-btn" onClick={() => setConfirm(true)} aria-label={t("common.delete")}><Icon name="trash" /></button>} />
      <div className="stack">
        <div className="stats">
          <Stat value={plan.daysPerWeek} label={t("plan.stat.days")} />
          <Stat value={plan.sessionMinutes} label={t("plan.stat.duration")} />
          <Stat value={t(`plan.goal.${plan.goal}`)} label={t("plan.stat.goal")} />
        </div>
        {plan.days.map((d, i) => (
          <PlanDayCard key={d.id} day={d} index={i} onSwap={(e) => training.savePlan(swapExercise(content, plan, d.id, e.id))}>
            <a className="btn start-day" href={`#/plans/go/${plan.id}/${d.id}`}><Icon name="resume" size={18} fill /> {t("plan.startDay")}</a>
          </PlanDayCard>
        ))}
      </div>
      {confirm && (
        <Sheet onClose={() => setConfirm(false)}>
          <div className="dialog">
            <h2>{t("plan.confirm.delete")}</h2>
            <div className="stack-sm" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={() => { training.deletePlan(plan); location.hash = "#/plans"; }}><Icon name="trash" size={18} /> {t("common.delete")}</button>
              <button className="btn btn-secondary" onClick={() => setConfirm(false)}>{t("common.cancel")}</button>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}
