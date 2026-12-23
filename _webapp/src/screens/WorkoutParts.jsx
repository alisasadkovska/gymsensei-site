// Pieces shared by the workout screens: date badge, stat tiles, history card.
import { useState } from "react";
import { useApp } from "../App.jsx";
import { posterURL } from "../content.js";
import { dayNum, headline, monthShort, timeLine, volumeValue } from "../format.js";
import { kcal, totalSets } from "../workouts.js";
import { Icon } from "../ui.jsx";

export function DateBadge({ ms }) {
  const { lang } = useApp();
  return (
    <div className="date-badge">
      <b>{dayNum(ms, lang)}</b>
      <span>{monthShort(ms, lang)}</span>
    </div>
  );
}

export function Stat({ value, unit, label }) {
  return (
    <div className="stat">
      <div className="v">{value}{unit && <small> {unit}</small>}</div>
      <div className="l">{label}</div>
    </div>
  );
}

export function WorkoutStats({ w, now }) {
  const { t, unit, bodyWeightKg } = useApp();
  const vol = volumeValue(w, unit);
  return (
    <div className="stats">
      <Stat value={w.exercises.length} label={t("plans.stat.exercises")} />
      <Stat value={totalSets(w)} label={t("plans.stat.sets")} />
      <Stat value={vol} unit={vol !== "—" ? t(`unit.${unit}`) : null} label={t("plans.stat.volume")} />
      <Stat value={Math.round(kcal(w, bodyWeightKg, now))} label={t("workout.kcal")} />
    </div>
  );
}

export function ExerciseThumb({ slug, size = 44 }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="thumb" style={{ width: size, height: size, borderRadius: 10 }}>
      <Icon name="dumbbell" size={size * 0.45} />
      {!failed && <img src={posterURL(slug)} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
}

export function PreviewStrip({ exercises }) {
  const { t, exercises: content } = useApp();
  const names = exercises.map((e) => content[e.slug]?.n ?? e.slug);
  const rest = names.length - 2;
  return (
    <div className="row" style={{ gap: 10 }}>
      <div className="strip">
        {exercises.slice(0, 4).map((e, i) => <ExerciseThumb key={i} slug={e.slug} size={36} />)}
      </div>
      <div className="grow small muted clamp2">
        {names.slice(0, 2).join(", ")}{rest > 0 ? " " + t("workout.moreExercises", rest) : ""}
      </div>
    </div>
  );
}

export function SummaryCard({ w, href }) {
  const { t, lang } = useApp();
  return (
    <a className="card stack-sm workout-card" href={href} style={{ color: "inherit", gap: 14 }}>
      <div className="row">
        <DateBadge ms={w.startedAt} />
        <div className="grow">
          <div className="w-title">{headline(w, lang)}</div>
          <div className="small muted">{timeLine(w, t, lang)}</div>
        </div>
        <Icon name="chevron" size={16} className="chev" />
      </div>
      {w.exercises.length > 0 && <PreviewStrip exercises={w.exercises} />}
      <WorkoutStats w={w} />
    </a>
  );
}

export function ActionCard({ icon, title, subtitle, onClick, href, accent = true }) {
  const body = (
    <div className="row">
      <span className="action-icon" style={accent ? null : { background: "var(--surface-high)", color: "var(--text2)" }}>
        <Icon name={icon} size={22} />
      </span>
      <div className="grow">
        <div className="title" style={{ fontSize: 17 }}>{title}</div>
        {subtitle && <div className="sub">{subtitle}</div>}
      </div>
    </div>
  );
  return href
    ? <a className="card" href={href} style={{ color: "inherit", display: "block" }}>{body}</a>
    : <button className="card" style={{ width: "100%", textAlign: "left" }} onClick={onClick}>{body}</button>;
}
