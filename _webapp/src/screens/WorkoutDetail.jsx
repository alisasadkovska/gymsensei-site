// A finished workout: stats, each exercise with its sets (PR marked), delete.
import { useState } from "react";
import { useApp, back } from "../App.jsx";
import { nameOf, muscleKey } from "../content.js";
import { clock, headline, timeLine, weightText } from "../format.js";
import { loggedTiming } from "../timing.js";
import { better, bests, completedSets } from "../workouts.js";
import { Icon, Sheet } from "../ui.jsx";
import { DateBadge, ExerciseThumb, WorkoutStats } from "./WorkoutParts.jsx";

export default function WorkoutDetailScreen({ id }) {
  const { t, lang, unit, workouts: W, exercises, byId } = useApp();
  const [confirm, setConfirm] = useState(false);
  const w = W.history.find((x) => x.id === id);
  if (!w) return <div className="page"><div className="page-title"><button className="nav-back" onClick={() => back("/plans")}><Icon name="back" size={20} /> {t("web.back")}</button></div>{W.loaded ? <div className="empty"><h3>404</h3></div> : <div className="spinner" />}</div>;

  // Records: this workout's best set beats every older workout.
  const older = W.history.filter((x) => x.startedAt < w.startedAt);
  const prSlugs = new Set(Object.entries(bests(w)).filter(([slug, b]) => {
    const prev = older.map((o) => bests(o)[slug]).filter(Boolean);
    return prev.length && prev.every((p) => better(b, p));
  }).map(([s]) => s));
  const best = bests(w);

  return (
    <div className="page">
      <div className="page-title">
        <button className="nav-back" onClick={() => back("/plans")}><Icon name="back" size={20} /> {t("web.back")}</button>
        <span style={{ flex: 1 }} />
        <button className="icon-btn" onClick={() => setConfirm(true)} aria-label={t("common.delete")}><Icon name="trash" /></button>
      </div>
      <div className="stack">
        <div className="card stack-sm" style={{ gap: 14 }}>
          <div className="row">
            <DateBadge ms={w.startedAt} />
            <div className="grow">
              <div className="w-title">{headline(w, lang)}</div>
              <div className="small muted">{timeLine(w, t, lang)}</div>
            </div>
          </div>
          <WorkoutStats w={w} />
          <div className="caption muted">{t("workout.kcal.note")}</div>
        </div>
        {w.exercises.filter((e) => completedSets(e) > 0).map((ex) => {
          const content = exercises[ex.slug];
          const machine = ex.equipmentId ? byId[ex.equipmentId] : null;
          const sets = ex.sets.filter((s) => s.done);
          return (
            <div key={ex.id} className="card stack-sm">
              <a className="row" style={{ color: "inherit" }} href={`#/plans/m/${encodeURIComponent(ex.equipmentId ?? "_")}/e/${encodeURIComponent(ex.slug)}`}>
                <ExerciseThumb slug={ex.slug} />
                <div className="grow">
                  <div className="title">{content?.n ?? ex.slug} {prSlugs.has(ex.slug) && <span className="chip chip-accent" style={{ padding: "2px 7px" }}>{t("progress.record.pr")}</span>}</div>
                  <div className="sub">{machine ? nameOf(machine, lang) : content?.p.map((m) => t(muscleKey(m))).join(" · ")}</div>
                </div>
                <Icon name="chevron" size={16} className="chev" />
              </a>
              <div className="chips">
                {sets.map((s, i) => (
                  <span key={s.id} className={`set-chip ${best[ex.slug]?.setId === s.id && prSlugs.has(ex.slug) ? "best" : ""}`}>
                    <b>{i + 1}</b>{s.side ? ` ${t(`workout.side.${s.side}`)}` : ""} {s.seconds != null
                      ? <>{s.weightKg > 0 && `${weightText(s.weightKg, unit, t)} · `}{clock(s.seconds)}</>
                      : <>{s.weightKg > 0 ? weightText(s.weightKg, unit, t) : t("workout.bodyweight")} ×{s.reps}</>}
                  </span>
                ))}
              </div>
              <div className="caption muted">{t("plans.stat.sets")}: {sets.length} · {loggedTiming(ex)
                ? clock(sets.reduce((a, s) => a + (s.seconds ?? 0), 0))
                : t("progress.record.reps", sets.reduce((a, s) => a + s.reps, 0))}</div>
            </div>
          );
        })}
      </div>
      {confirm && (
        <Sheet onClose={() => setConfirm(false)}>
          <div className="dialog">
            <h2>{t("workout.confirm.delete")}</h2>
            <div className="stack-sm" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={async () => { await W.remove(w); location.hash = "#/plans"; }}><Icon name="trash" size={18} /> {t("common.delete")}</button>
              <button className="btn btn-secondary" onClick={() => setConfirm(false)}>{t("common.cancel")}</button>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}
