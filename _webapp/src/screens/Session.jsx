// Workout being recorded (and the Log past workout editor): header with the
// clock, stats and body weight, one card per exercise with its sets, Scan a
// machine, Add exercise, Finish, Discard. Then the celebration screen.
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp, back } from "../App.jsx";
import { nameOf, muscleKey } from "../content.js";
import { recognize, toPayload, ScanError } from "../api.js";
import { clock, headline, weightText } from "../format.js";
import { completedSets, duration, fromKg, newExercise, newSet, toKg, trim, uuid } from "../workouts.js";
import { catalogueId } from "../cards.js";
import { loggedTiming, timeText, timingInfo, usesWeight } from "../timing.js";
import { Icon, Sheet, Thumb, themedImg } from "../ui.jsx";
import { writeBodyWeight } from "../firebase.js";
import { useConsent } from "./Consent.jsx";
import { DateBadge, ExerciseThumb, Stat, WorkoutStats } from "./WorkoutParts.jsx";

// ----- Countdown (3, 2, 1, Go!) -----
export function Countdown({ onDone }) {
  const { t } = useApp();
  const [step, setStep] = useState(3);
  useEffect(() => {
    if (step < 0) { onDone(); return; }
    const id = setTimeout(() => setStep(step - 1), step === 0 ? 700 : 850);
    return () => clearTimeout(id);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = Math.max(step, 0);
  return (
    <div className="countdown">
      <svg width="240" height="240" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="110" fill="none" stroke="var(--stroke)" strokeWidth="10" />
        <circle cx="120" cy="120" r="110" fill="none" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={691} strokeDashoffset={691 * (shown / 3)} transform="rotate(-90 120 120)"
                style={{ transition: "stroke-dashoffset .8s ease" }} />
      </svg>
      <div key={shown} className={`count ${shown ? "" : "go"}`}>{shown ? shown : t("workout.countdown.go")}</div>
    </div>
  );
}

// ----- Celebration -----
const GREETINGS = [1, 2, 3, 4, 5].map((n) => `workout.done.greeting.${n}`);
export function CompleteView({ summary, onDone }) {
  const { t, lang, exercises, bodyWeightKg } = useApp();
  const w = summary.workout;
  const [greeting] = useState(() => GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
  return (
    <div className="page complete">
      <img className="pop" src={themedImg("workout-complete")} alt="" />
      <h1 className="machine-name" style={{ textAlign: "center", fontSize: 30 }}>{t(greeting)}</h1>
      <div style={{ textAlign: "center", color: "var(--accent)", fontWeight: 600 }}>{headline(w, lang)}</div>
      <div className="muted" style={{ textAlign: "center", marginTop: 6 }}>{t("workout.done.saved")}</div>
      <div className="stats" style={{ marginTop: 20 }}>
        <Stat value={completedSetsTotal(w)} label={t("plans.stat.sets")} />
        <Stat value={`${Math.max(1, Math.floor(duration(w) / 60))}${t("workout.done.minutes")}`} label={t("plans.stat.duration")} />
        <Stat value={`≈ ${Math.round(w.caloriesKcal ?? 0)}`} label={t("workout.kcal")} />
      </div>
      {summary.newRecords.length > 0 && (
        <div className="card stack-sm" style={{ marginTop: 16 }}>
          <h2 className="h2">🏆 {t("session.newRecords")}</h2>
          {summary.newRecords.map((slug) => <div key={slug} className="row"><ExerciseThumb slug={slug} size={36} /><span className="grow title">{exercises[slug]?.n ?? slug}</span><span className="chip chip-accent">{t("progress.record.new")}</span></div>)}
        </div>
      )}
      <button className="btn btn-primary" style={{ marginTop: 24 }} onClick={onDone}>{t("common.done")}</button>
    </div>
  );
}
const completedSetsTotal = (w) => w.exercises.reduce((a, e) => a + completedSets(e), 0);

// ----- Number field: shows the value, edits as text -----
function NumberField({ value, onCommit, label, decimals = true, placeholder }) {
  const [text, setText] = useState(null);
  return (
    <input className="num" inputMode={decimals ? "decimal" : "numeric"} aria-label={label}
           value={text ?? (value ? trim(value) : "")} placeholder={placeholder ?? label}
           onFocus={(e) => { setText(value ? trim(value) : ""); setTimeout(() => e.target.select(), 0); }}
           onChange={(e) => setText(e.target.value)}
           onBlur={() => {
             const v = parseFloat((text ?? "").replace(",", "."));
             if (!Number.isNaN(v) && v >= 0) onCommit(decimals ? v : Math.round(v));
             setText(null);
           }}
           onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
  );
}

// ----- One exercise card -----
function ExerciseCard({ ex, onChange, onRemove, lastTime, linkBase }) {
  const { t, lang, unit, exercises, byId } = useApp();
  const [menu, setMenu] = useState(false);
  const content = exercises[ex.slug];
  const machine = ex.equipmentId ? byId[ex.equipmentId] : null;
  const subtitle = machine ? nameOf(machine, lang) : content?.p.map((m) => t(muscleKey(m))).join(" · ") ?? "";
  const timing = loggedTiming(ex), info = timing && timingInfo(timing);
  // Hidden for cardio and other timed exercises done without a load.
  const showWeight = !timing || usesWeight(ex.slug) || ex.sets.some((s) => s.weightKg > 0);
  const gridClass = `${showWeight ? "" : "one"} ${ex.unilateral ? "uni" : ""}`;
  const set = (i, patch) => onChange({ ...ex, sets: ex.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const removeSet = (i) => { const sets = ex.sets.filter((_, j) => j !== i); sets.length ? onChange({ ...ex, sets }) : onRemove(); };
  const toggleUnilateral = () => {
    const on = !ex.unilateral;
    onChange({ ...ex, unilateral: on, sets: ex.sets.map((s, i) => { const { side, ...rest } = s; return on ? { ...rest, side: i % 2 ? "right" : "left" } : rest; }) });
  };
  return (
    <div className="card ex-card">
      <div className="row">
        <a className="row grow" href={`${linkBase}${encodeURIComponent(ex.equipmentId ?? "_")}/e/${encodeURIComponent(ex.slug)}`} style={{ color: "inherit", minWidth: 0 }}>
          <ExerciseThumb slug={ex.slug} />
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="title ellipsis">{content?.n ?? ex.slug} {ex.unilateral && <span className="chip" style={{ padding: "2px 6px", fontSize: 10 }}>{t("workout.unilateral.tag")}</span>}</div>
            {subtitle && <div className="sub ellipsis">{subtitle}</div>}
          </div>
        </a>
        <button className="icon-btn" onClick={() => setMenu(true)} aria-label={t("workout.exercise.options")}><Icon name="more" /></button>
      </div>
      {lastTime && <div className="small muted row" style={{ gap: 6 }}><Icon name="history" size={14} />{t("workout.lastTime", lastTime)}</div>}
      <div className={`set-grid head ${gridClass}`}>
        <span>{t("workout.set")}</span>{ex.unilateral && <span />}{showWeight && <span>{t("workout.weight")}</span>}<span>{t(info ? info.columnKey : "workout.reps")}</span><span />
      </div>
      {ex.sets.map((s, i) => (
        <div key={s.id} className={`set-grid ${gridClass}`}>
          <button className={`set-no ${s.done ? "done" : ""}`} onClick={() => removeSet(i)} title={t("workout.removeSet")} aria-label={`${t("workout.setNumber", i + 1)}, ${t("workout.removeSet")}`}>
            {i + 1}<Icon name="x" size={10} />
          </button>
          {ex.unilateral && (
            <button className="side" onClick={() => set(i, { side: s.side === "left" ? "right" : "left" })} aria-label={t(`workout.side.${s.side ?? "left"}.full`)}>
              {t(`workout.side.${s.side ?? "left"}`)}
            </button>
          )}
          {showWeight && (
            <div className="num-wrap">
              <NumberField value={fromKg(s.weightKg, unit)} label={t("workout.weight")} placeholder="0" onCommit={(v) => set(i, { weightKg: toKg(v, unit) })} />
              <span className="unit">{t(`unit.${unit}`)}</span>
            </div>
          )}
          {info ? (
            <div className="num-wrap">
              <NumberField value={(s.seconds ?? 0) / info.perUnit} label={t(info.columnKey)} placeholder="0" decimals={timing === "cardio"}
                           onCommit={(v) => set(i, { seconds: Math.round(Math.min(v, 100000) * info.perUnit) })} />
              <span className="unit">{t(info.unitKey)}</span>
            </div>
          ) : (
            <NumberField value={s.reps} label={t("workout.reps")} placeholder="0" decimals={false} onCommit={(v) => set(i, { reps: v })} />
          )}
          <button className={`check ${s.done ? "done" : ""}`} onClick={() => { set(i, { done: !s.done }); navigator.vibrate?.(10); }}
                  aria-pressed={s.done} aria-label={t("workout.setNumber", i + 1)}>
            <Icon name={s.done ? "checkFill" : "circle"} size={24} />
          </button>
        </div>
      ))}
      <button className="add-set" onClick={() => onChange({ ...ex, sets: [...ex.sets, newSet(ex.sets.at(-1), ex.unilateral, ex.slug)] })}>
        <Icon name="plusCircle" size={16} /> {t("workout.addSet")}
      </button>
      {menu && (
        <Sheet title={content?.n ?? ex.slug} onClose={() => setMenu(false)}>
          <div className="stack-sm">
            <label className="setting" style={{ borderTop: 0 }}>
              <Icon name="dumbbell" />
              <span className="label">{t("workout.unilateral")}</span>
              <input type="checkbox" className="switch" checked={!!ex.unilateral} onChange={toggleUnilateral} />
            </label>
            <button className="btn btn-danger" onClick={() => { setMenu(false); onRemove(); }}><Icon name="trash" size={18} /> {t("workout.removeExercise")}</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

// ----- Add exercise -----
function ExercisePicker({ onPick, onClose, inWorkout }) {
  const { t, lang, equipment, exercises, favs, byId } = useApp();
  const [q, setQ] = useState("");
  const all = useMemo(() => {
    // Old text guides (gen-*) without video that no machine lists any more stay out.
    const listed = new Set(equipment.flatMap((e) => [...e.movekit, ...e.movekit_fallback]));
    return Object.entries(exercises).filter(([slug]) => !slug.startsWith("gen-") || listed.has(slug))
      .sort((a, b) => a[1].n.localeCompare(b[1].n, lang));
  }, [equipment, exercises, lang]);
  const needle = q.trim().toLocaleLowerCase(lang);
  const list = needle ? all.filter(([slug, x]) => x.n.toLocaleLowerCase(lang).includes(needle) || slug.includes(needle.replace(/\s+/g, "-"))) : all.slice(0, 80);
  // Suggested: exercises for the machines in your favourites (the web has no gyms yet).
  const suggested = needle ? [] : favs.flatMap((id) => (byId[id]?.movekit ?? []).map((s) => [s, catalogueId(byId[id])])).filter(([s]) => exercises[s]).slice(0, 30);
  const row = (slug, equipmentId, highlight) => (
    <button key={slug + (equipmentId ?? "")} className="row row-card" onClick={() => { onPick(slug, equipmentId); onClose(); }}>
      <ExerciseThumb slug={slug} size={40} />
      <div className="grow">
        <div className="title">{exercises[slug].n}</div>
        <div className="sub">{inWorkout.has(slug) ? t("workout.alreadyAdded") : exercises[slug].p.map((m) => t(muscleKey(m))).join(" · ")}</div>
      </div>
      <Icon name={inWorkout.has(slug) ? "checkFill" : "plusCircle"} size={22} style={{ color: highlight || inWorkout.has(slug) ? "var(--success)" : "var(--accent)" }} />
    </button>
  );
  return (
    <Sheet title={t("workout.addExercise")} onClose={onClose} closeLabel={t("common.close")}>
      <label className="search" style={{ marginBottom: 12 }}>
        <Icon name="search" size={18} />
        <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("workout.searchExercise")} />
      </label>
      <div className="stack-sm">
        {suggested.length > 0 && <div className="section-label" style={{ color: "var(--accent)" }}>{t("web.favoritesExercises")}</div>}
        {suggested.map(([s, id]) => row(s, id, true))}
        <div className="section-label">{t(needle ? "workout.searchResults" : "workout.allExercises")}</div>
        {list.map(([s]) => row(s, null, false))}
      </div>
    </Sheet>
  );
}

// ----- Scan a machine, then pick its exercise -----
function MachineScan({ onPick, onClose }) {
  const { t, lang, byId, exercises, isPro, scansLeft, openPaywall } = useApp();
  const fileRef = useRef(null);
  const [state, setState] = useState({ step: "pick" }); // pick | busy | results | error
  const [askConsent, consentSheet] = useConsent();
  useEffect(() => { fileRef.current?.click(); }, []);
  const send = async (file) => {
    setState({ step: "busy" });
    let base64;
    try {
      base64 = await toPayload(file);
      const res = await recognize(base64);
      if (!res.matches.length) { setState({ step: "error", message: t("scan.noresult") + (isPro ? "" : "\n\n" + t("scan.notCounted")) }); return; }
      setState({ step: "results", machines: [...res.matches.map((m) => m.equipment_id), ...res.lookalikes].filter((id) => byId[id]) });
    } catch (e) {
      const kind = e instanceof ScanError ? e.kind : "generic";
      if (kind === "quota") { onClose(); openPaywall("quota"); return; }
      setState({ step: "error", message: t(kind === "connection" ? "scan.error.connection" : "scan.error.generic"),
                 retry: base64 ? () => send(file) : null });
    }
  };
  return (
    <Sheet title={t("workout.scanMachine")} onClose={onClose} closeLabel={t("common.close")}>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden
             onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) askConsent(() => send(f)); }} />
      {consentSheet}
      {state.step === "pick" && (
        <div className="stack-sm">
          <p className="muted" style={{ margin: 0 }}>{t("workout.scan.hint")}</p>
          {!isPro && <div className="small muted">{t("web.scan.left", scansLeft)}</div>}
          <button className="btn btn-primary" onClick={() => fileRef.current?.click()}><Icon name="camera" /> {t("web.scan.take")}</button>
        </div>
      )}
      {state.step === "busy" && <div className="dialog"><Icon name="eye" size={40} className="eye-pulse" style={{ color: "var(--accent)", margin: "12px auto" }} /><p>{t("scan.analyzing")}</p></div>}
      {state.step === "error" && (
        <div className="stack-sm">
          <p style={{ whiteSpace: "pre-line", margin: 0 }}>{state.message}</p>
          {state.retry && <button className="btn btn-primary" onClick={state.retry}>{t("common.tryAgain")}</button>}
          <button className="btn btn-secondary" onClick={() => fileRef.current?.click()}><Icon name="camera" /> {t("web.scan.take")}</button>
        </div>
      )}
      {state.step === "results" && (
        <div className="stack-sm">
          <div className="small muted">{t("web.scanMachine.pick")}</div>
          {state.machines.map((id) => {
            const e = byId[id];
            const slugs = [...e.movekit, ...e.movekit_fallback].filter((s) => exercises[s]);
            return (
              <div key={id} className="card stack-sm" style={{ background: "var(--surface-high)", border: 0 }}>
                <div className="row"><Thumb equipment={e} style={{ width: 40, height: 40 }} radius={10} /><div className="grow title">{nameOf(e, lang)}</div></div>
                {slugs.length ? slugs.map((s) => (
                  <button key={s} className="row" style={{ padding: "6px 0" }} onClick={() => { onPick(s, id); onClose(); }}>
                    <span className="grow" style={{ textAlign: "left" }}>{exercises[s].n}</span>
                    <Icon name="plusCircle" size={22} style={{ color: "var(--accent)" }} />
                  </button>
                )) : <div className="small muted">{t("workout.scan.noExercises")}</div>}
              </div>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}

// ----- Live clock -----
function useNow(active) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!active) return; const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, [active]);
  return now;
}

function BodyWeightRow() {
  const { t, unit, user, bodyWeightKg } = useApp();
  return (
    <div className="row">
      <Icon name="person" size={20} style={{ color: "var(--accent)" }} />
      <div className="grow">
        <div style={{ fontWeight: 500, fontSize: 15 }}>{t("workout.bodyWeight")}</div>
        <div className="caption muted">{t("workout.bodyWeight.footer")}</div>
      </div>
      <div style={{ width: 84, flex: "none" }}>
        <NumberField value={bodyWeightKg ? fromKg(bodyWeightKg, unit) : 0} label="—"
                     onCommit={(v) => { const kg = toKg(v, unit); if (kg >= 30 && kg <= 300 && user) writeBodyWeight(user.uid, kg); }} />
      </div>
      <span className="small muted">{t(`unit.${unit}`)}</span>
    </div>
  );
}

// ----- The recording screen -----
export default function SessionScreen() {
  const { t, lang, user, unit, workouts: W, requireSignIn } = useApp();
  const [countdown, setCountdown] = useState(!W.active);
  const [picker, setPicker] = useState(false);
  const [scanner, setScanner] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const w = W.active;
  const now = useNow(!!w && !w.pausedAt);

  useEffect(() => { if (!user) requireSignIn(undefined, "web.signin.workout"); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => W.setLastFinished(null), []); // eslint-disable-line react-hooks/exhaustive-deps
  // Ended elsewhere (auto-stop, another tab): back to the Plans tab.
  useEffect(() => { if (!w && !countdown && !W.lastFinished) location.hash = "#/plans"; }, [w, countdown, W.lastFinished]);
  const inWorkout = useMemo(() => new Set(w?.exercises.map((e) => e.slug) ?? []), [w]);

  const lastTime = (slug) => {
    const prev = W.lastPerformance(slug);
    const done = prev?.sets.filter((s) => s.done) ?? [];
    if (!done.length) return null;
    const top = Math.max(...done.map((s) => s.weightKg));
    return (done[0].seconds != null ? timeText(prev) : `${done.length} × ${done[0].reps}`) + (top > 0 ? ` · ${weightText(top, unit, t)}` : "");
  };

  if (W.lastFinished) return <CompleteView summary={W.lastFinished} onDone={() => { W.setLastFinished(null); location.hash = "#/plans"; }} />;
  if (!user) return <div className="page"><div className="card muted">{t("web.workout.signin")}</div></div>;
  if (!w && countdown) return <Countdown onDone={() => { setCountdown(false); W.start(); }} />;
  if (!w) return <div className="page"><div className="spinner" /></div>;

  const finish = async () => {
    document.activeElement?.blur?.();
    await new Promise((r) => setTimeout(r, 0)); // let the field being typed in save first
    const s = await W.finish();
    if (!s) location.hash = "#/plans";
  };

  return (
    <div className="page session">
      <div className="page-title">
        <button className="nav-back" onClick={() => back("/plans")}><Icon name="chevronDown" size={20} /></button>
        <span style={{ flex: 1 }} />
        <button className="btn btn-primary" style={{ width: "auto", padding: "9px 18px", fontSize: 15 }} onClick={finish}>{t("workout.finish")}</button>
      </div>
      <div className="stack">
        <div className="card stack-sm" style={{ gap: 14 }}>
          <div className="row">
            <DateBadge ms={w.startedAt} />
            <div className="grow" style={{ minWidth: 0 }}>
              <input className="title-field" value={w.title} placeholder={headline(w, lang)} aria-label={t("workout.title.placeholder")}
                     onChange={(e) => W.setTitle(e.target.value)} />
              <div className="small muted row" style={{ gap: 6 }}>
                <span className={`rec ${w.pausedAt ? "paused" : ""}`} />
                {new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit" }).format(w.startedAt)} · <span className="mono">{clock(duration(w, now))}</span>
              </div>
            </div>
            <button className={`pause-btn ${w.pausedAt ? "paused" : ""}`} onClick={W.togglePause}
                    aria-label={t(w.pausedAt ? "session.resume" : "session.pause")}>
              <Icon name={w.pausedAt ? "resume" : "pause"} size={20} fill />
            </button>
          </div>
          {w.pausedAt && <div className="paused-note"><Icon name="pause" size={16} fill /> {t("workout.paused.note")}</div>}
          <WorkoutStats w={w} now={now} />
          <div className="hr" />
          <BodyWeightRow />
        </div>

        {!w.exercises.length && <div className="card muted small">{t("workout.empty")}</div>}
        {w.exercises.map((ex) => (
          <ExerciseCard key={ex.id} ex={ex} onChange={W.updateExercise} onRemove={() => W.removeExercise(ex.id)}
                        lastTime={lastTime(ex.slug)} linkBase="#/plans/m/" />
        ))}
        <button className="btn btn-primary" onClick={() => setScanner(true)}><Icon name="scan" /> {t("workout.scanMachine")}</button>
        <button className="btn btn-secondary" onClick={() => setPicker(true)}><Icon name="plus" /> {t("workout.addExercise")}</button>
        <button className="btn btn-tertiary" style={{ color: "var(--accent)" }} onClick={() => setConfirmDiscard(true)}>{t("workout.discard")}</button>
      </div>

      {picker && <ExercisePicker inWorkout={inWorkout} onPick={W.addExercise} onClose={() => setPicker(false)} />}
      {scanner && <MachineScan onPick={W.addExercise} onClose={() => setScanner(false)} />}
      {confirmDiscard && (
        <Sheet onClose={() => setConfirmDiscard(false)}>
          <div className="dialog">
            <h2>{t("workout.confirm.discard")}</h2>
            <div className="stack-sm" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={() => { W.discard(); location.hash = "#/plans"; }}>{t("workout.discard")}</button>
              <button className="btn btn-secondary" onClick={() => setConfirmDiscard(false)}>{t("common.cancel")}</button>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}

// ----- Log a past workout -----
export function PastWorkoutScreen() {
  const { t, lang, user, unit, workouts: W, requireSignIn } = useApp();
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const [date, setDate] = useState(today.toISOString().slice(0, 10));
  const [time, setTime] = useState("18:00");
  const [minutes, setMinutes] = useState(60);
  const [title, setTitle] = useState("");
  const [exs, setExs] = useState([]);
  const [picker, setPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (!user) requireSignIn(undefined, "web.signin.workout"); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!user) return <div className="page"><div className="card muted">{t("web.workout.signin")}</div></div>;

  const start = new Date(`${date}T${time}`).getTime();
  const draft = { id: uuid(), startedAt: start, finishedAt: Math.min(start + minutes * 60_000, Date.now()), title, exercises: exs, pausedSeconds: 0 };
  const add = (slug, equipmentId) => {
    const prev = W.lastPerformance(slug);
    const ex = newExercise(slug, equipmentId);
    // Past sets are saved as done; start from the last time's numbers.
    const base = prev?.sets.filter((s) => s.done) ?? [];
    ex.sets = (base.length ? base : ex.sets).map((s) => ({ id: uuid(), reps: s.reps, weightKg: s.weightKg, done: true,
      ...(s.seconds != null ? { seconds: s.seconds } : {}) }));
    setExs((list) => [...list, ex]);
  };
  const save = async () => {
    setSaving(true);
    await W.logPast({ ...draft, exercises: exs.filter((e) => completedSets(e) > 0) });
    location.hash = "#/plans";
  };
  return (
    <div className="page session">
      <div className="page-title">
        <button className="nav-back" onClick={() => back("/plans")}><Icon name="back" size={20} /> {t("web.back")}</button>
        <h1 style={{ textAlign: "center" }}>{t("workout.past.title")}</h1>
        <button className="btn btn-primary" style={{ width: "auto", padding: "9px 18px", fontSize: 15 }}
                disabled={saving || !exs.some((e) => completedSets(e) > 0) || !(start <= Date.now())} onClick={save}>{t("web.save")}</button>
      </div>
      <div className="stack">
        <div className="card stack-sm">
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("workout.title.placeholder")} />
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <label className="grow" style={{ minWidth: 150 }}><div className="caption muted">{t("web.past.date")}</div><input className="field" type="date" value={date} max={today.toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} /></label>
            <label style={{ width: 130 }}><div className="caption muted">{t("workout.edit.start")}</div><input className="field" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
            <label style={{ width: 90 }}><div className="caption muted">{t("web.past.duration")}</div><input className="field" type="number" min="1" max="600" value={minutes} onChange={(e) => setMinutes(Math.max(1, +e.target.value || 1))} /></label>
          </div>
        </div>
        <div className="small muted" style={{ margin: "0 4px" }}>{t("workout.past.footer")}</div>
        {exs.map((ex) => (
          <ExerciseCard key={ex.id} ex={ex} linkBase="#/plans/m/" lastTime={null}
                        onChange={(next) => setExs((l) => l.map((e) => (e.id === next.id ? next : e)))}
                        onRemove={() => setExs((l) => l.filter((e) => e.id !== ex.id))} />
        ))}
        <button className="btn btn-secondary" onClick={() => setPicker(true)}><Icon name="plus" /> {t("workout.addExercise")}</button>
      </div>
      {picker && <ExercisePicker inWorkout={new Set(exs.map((e) => e.slug))} onPick={add} onClose={() => setPicker(false)} />}
    </div>
  );
}
