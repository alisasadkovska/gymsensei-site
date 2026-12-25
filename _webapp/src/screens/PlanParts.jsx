// Pieces shared by the plan screens: pickers, day cards, plan card.
import { useApp } from "../App.jsx";
import { muscleKey, nameOf } from "../content.js";
import { dayMinutes, FOCUS_MUSCLES, SESSION_OPTIONS, uniqueExercises, weeklySets } from "../planner.js";
import { prescription } from "../timing.js";
import { Icon } from "../ui.jsx";
import { ExerciseThumb, PreviewStrip, Stat } from "./WorkoutParts.jsx";

export function PageBar({ title, onBack, right }) {
  const { t } = useApp();
  return (
    <div className="page-title">
      <button className="nav-back" onClick={onBack}><Icon name="back" size={20} /> {t("web.back")}</button>
      <h1 className="ellipsis" style={{ textAlign: "center", fontSize: 18 }}>{title}</h1>
      <span style={{ minWidth: 60, display: "flex", justifyContent: "flex-end" }}>{right}</span>
    </div>
  );
}

export function Radio({ on, disabled, locked, onClick, children }) {
  return (
    <button className="radio-row" role="radio" aria-checked={on} disabled={disabled} onClick={onClick}>
      <span className={`radio-dot ${on ? "on" : ""}`} />
      <span className="grow">{children}</span>
      {locked && <Icon name="crown" size={16} style={{ color: "var(--accent)" }} />}
    </button>
  );
}

/** Up to 3 muscles, numbered in the order they were picked. */
export function FocusPicker({ value, onChange, subtitle }) {
  const { t } = useApp();
  const toggle = (m) => (value.includes(m) ? onChange(value.filter((x) => x !== m)) : value.length < 3 && onChange([...value, m]));
  return (
    <div className="card stack-sm">
      <div className="row">
        <h2 className="h2 grow">{t("plan.focus.title")}</h2>
        {value.length > 0 && <button className="fold-btn" onClick={() => onChange([])}>{t("plan.focus.clear")}</button>}
      </div>
      <div className="caption muted">{t(subtitle ?? "plan.focus.subtitle")}</div>
      <div className="chips">
        {FOCUS_MUSCLES.map((m) => {
          const i = value.indexOf(m);
          return (
            <button key={m} className={`pick ${i >= 0 ? "on" : ""}`} aria-pressed={i >= 0} disabled={i < 0 && value.length >= 3} onClick={() => toggle(m)}>
              {i >= 0 && <b>{i + 1}</b>}{t(muscleKey(m))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Choices({ title, value, text, options, onPick, max = Infinity, onLocked, hint }) {
  return (
    <div className="card stack-sm">
      <div className="row"><h2 className="h2 grow">{title}</h2><b style={{ color: "var(--accent)" }}>{text}</b></div>
      <div className="choices">
        {options.map((o) => (
          <button key={o} className={`${o === value ? "on" : ""} ${o > max ? "locked" : ""}`} aria-pressed={o === value}
                  onClick={() => (o > max ? onLocked() : onPick(o))}>{o}</button>
        ))}
      </div>
      {hint && <div className="caption muted">{hint}</div>}
    </div>
  );
}
export function DaysPicker({ value, onChange }) {
  const { t, training, openPaywall } = useApp();
  return <Choices title={t("plan.builder.days")} value={value} text={value} options={[1, 2, 3, 4, 5, 6, 7]}
                  max={training.maxDays} onLocked={() => openPaywall()} onPick={onChange} />;
}
export function DurationPicker({ value, onChange }) {
  const { t } = useApp();
  return <Choices title={t("plan.builder.duration")} value={value} text={t("plan.minutes", value)} options={SESSION_OPTIONS}
                  onPick={onChange} hint={t("plan.builder.duration.hint")} />;
}

export function PlanDayCard({ day, index, onSwap, children }) {
  const { t, lang, exercises, byId } = useApp();
  return (
    <div className="card stack-sm">
      <div className="row" style={{ gap: 8 }}>
        <span className="caption muted" style={{ fontWeight: 800 }}>{t("plan.dayNumber", index + 1)}</span>
        <span className="grow" style={{ fontWeight: 700, color: "var(--accent)" }}>{t(day.titleKey)}</span>
        <span className="caption muted">{t("plan.minutes", dayMinutes(day))}</span>
      </div>
      {day.exercises.map((e) => (
        <div key={e.id} className="row" style={{ gap: 8 }}>
          <a className="row grow" style={{ color: "inherit", minWidth: 0 }}
             href={`#/plans/m/${encodeURIComponent(e.equipmentId ?? "_")}/e/${encodeURIComponent(e.slug)}`}>
            <ExerciseThumb slug={e.slug} />
            <div className="grow">
              <div style={{ fontSize: 15 }}>{exercises[e.slug]?.n ?? e.slug}</div>
              {byId[e.equipmentId] && <div className="sub ellipsis">{nameOf(byId[e.equipmentId], lang)}</div>}
            </div>
            <span className="small muted mono">{prescription(e, t)}</span>
          </a>
          {onSwap && <button className="icon-btn" onClick={() => onSwap(e)} aria-label={t("web.plan.swap")} title={t("web.plan.swap")}><Icon name="swap" size={18} /></button>}
        </div>
      ))}
      {children}
    </div>
  );
}

export const planTitle = (plan, t) => plan.name || t(`plan.split.${plan.split}`);

export function PlanCard({ plan }) {
  const { t, lang } = useApp();
  const list = uniqueExercises(plan);
  return (
    <a className="card stack-sm workout-card" href={`#/plans/p/${plan.id}`} style={{ color: "inherit", gap: 14 }}>
      <div className="row">
        <div className="date-badge"><b>{plan.daysPerWeek}</b><span>{t("plan.badge.perWeek")}</span></div>
        <div className="grow">
          <div className="w-title">{planTitle(plan, t)}</div>
          <div className="small muted">{t(`plan.goal.${plan.goal}`)} · {new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" }).format(plan.createdAt)}</div>
        </div>
        <Icon name="chevron" size={16} className="chev" />
      </div>
      {plan.split !== "full_body" && (
        <div className="chips" style={{ gap: 6 }}>
          {plan.days.map((d, i) => <span key={d.id} className="chip"><b style={{ color: "var(--accent)", marginRight: 5 }}>{i + 1}</b>{t(d.titleKey)}</span>)}
        </div>
      )}
      {list.length > 0 && <PreviewStrip exercises={list} />}
      <div className="stats">
        <Stat value={plan.daysPerWeek} label={t("plan.stat.days")} />
        <Stat value={plan.sessionMinutes} unit={t("workout.done.minutes").trim()} label={t("plan.stat.duration")} />
        <Stat value={list.length} label={t("plan.stat.exercises")} />
        <Stat value={weeklySets(plan)} label={t("plan.stat.weeklySets")} />
      </div>
    </a>
  );
}

/** Everything the generator needs, for the given gym (active one by default). */
export function usePlanContent(gym) {
  const { equipment, exercises, favs, training } = useApp();
  return { equipment, exercises, favorites: favs, gymIds: (gym ?? training.activeGym)?.equipmentIds ?? [] };
}
