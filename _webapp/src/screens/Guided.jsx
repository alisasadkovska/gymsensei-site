// Guided workout: a plan day played set by set with rest timer and voice cues.
// Timed exercises (planks, bikes, swimming) get their own countdown.
// Sets go into the running workout, so it lands in History like any other and
// survives a reload (it then continues in the Workout tab).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../App.jsx";
import { hasVideo, nameOf, posterURL, videoURL } from "../content.js";
import { REST_SECONDS } from "../planner.js";
import { say, setVoice, stopSpeech, voiceOn } from "../speech.js";
import { clock } from "../clock.js";
import { planTiming, spokenTime, timed, timingInfo, usesWeight } from "../timing.js";
import { fromKg, toKg, trim } from "../workouts.js";
import { Icon, Sheet, Thumb } from "../ui.jsx";
import { CompleteView, Countdown } from "./Session.jsx";
import { ExerciseThumb } from "./WorkoutParts.jsx";

export default function GuidedScreen({ planId, dayId }) {
  const { t, training, workouts: W } = useApp();
  const plan = training.plans.find((p) => p.id === planId);
  const day = plan?.days.find((d) => d.id === dayId);
  const [ready, setReady] = useState(false);
  // Another workout already running when this opened: ask before replacing it.
  const conflict = !!W.active && !ready;
  useEffect(() => { W.setLastFinished(null); return () => W.setLastFinished(null); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!day?.exercises.length) {
    return <div className="page">{training.loaded ? <div className="empty"><h3>404</h3><a href="#/plans">{t("web.back")}</a></div> : <div className="spinner" />}</div>;
  }
  if (conflict) {
    return (
      <Sheet onClose={() => history.back()}>
        <div className="dialog">
          <h2>{t("web.guided.running")}</h2>
          <p>{t("web.guided.running.message")}</p>
          <div className="stack-sm">
            <a className="btn btn-primary" href="#/plans/session">{t("plans.continue")}</a>
            <button className="btn btn-danger" onClick={() => { W.discard(); }}>{t("web.guided.replace")}</button>
          </div>
        </div>
      </Sheet>
    );
  }
  if (W.lastFinished) return <CompleteView summary={W.lastFinished} onDone={() => { location.hash = "#/plans"; }} />;
  if (!ready) return <Countdown onDone={() => { W.start(t(day.titleKey)); setReady(true); }} />;
  return <Player day={day} goal={plan.goal} />;
}

function Player({ day, goal }) {
  const { t, lang, unit, exercises, byId, workouts: W } = useApp();
  const list = useMemo(() => day.exercises.map((e) => timed(e, goal)), [day, goal]);
  const restTotal = REST_SECONDS[goal] ?? 90;
  const [i, setI] = useState(0);
  const [set, setSet] = useState(1);
  const [mode, setMode] = useState("work");  // work | rest | time (a timed set is counting down)
  const [left, setLeft] = useState(0);       // seconds left of the rest or the timed set
  const [seconds, setSeconds] = useState(list[0].seconds ?? 0); // target of a timed set
  const [done, setDone] = useState(0);
  const [weightKg, setWeightKg] = useState(0);
  const [reps, setReps] = useState(list[0].reps);
  const [voice, setVoiceState] = useState(voiceOn);
  const [quit, setQuit] = useState(false);
  const [details, setDetails] = useState(null);
  const finishing = useRef(false);
  // Auto-stopped for inactivity: already saved, so just leave.
  useEffect(() => { if (!W.active && !W.lastFinished && !finishing.current) location.hash = "#/plans"; }, [W.active, W.lastFinished]);
  const cur = list[i], next = list[i + 1];
  const paused = !!W.active?.pausedAt;
  const name = (e) => exercises[e.slug]?.n ?? e.slug;
  const speak = useCallback((key, ...args) => say(t(key, ...args), lang), [t, lang]);
  const total = list.reduce((a, e) => a + e.sets, 0);
  const lastSet = set >= cur.sets, lastExercise = i >= list.length - 1;
  const timing = planTiming(cur);
  /** "Starting with Front Plank. 3 sets of 30 seconds." */
  const introduce = (key, e, ...before) => {
    if (!planTiming(e)) { speak(key, ...before, name(e), e.sets, e.reps); return; }
    const time = spokenTime(e.seconds, lang);
    speak(`${key}.timed`, ...before, name(e), e.sets > 1 ? t("session.speech.setsOfTime", e.sets, time) : time);
  };

  // Last time's best weight and the plan's reps, per exercise.
  const loadInputs = (e) => {
    setReps(e.reps); setSeconds(e.seconds ?? 0);
    setWeightKg(!usesWeight(e.slug) || planTiming(e) === "cardio" ? 0 : Math.max(0, ...(W.lastPerformance(e.slug)?.sets.filter((s) => s.done).map((s) => s.weightKg) ?? [])));
  };
  useEffect(() => {
    loadInputs(cur);
    introduce("session.speech.first", cur);
    let lock; // keep the screen on while training
    const acquire = () => document.visibilityState === "visible" && navigator.wakeLock?.request("screen").then((l) => { lock = l; }).catch(() => {});
    acquire(); document.addEventListener("visibilitychange", acquire);
    return () => { document.removeEventListener("visibilitychange", acquire); lock?.release().catch(() => {}); stopSpeech(); W.keepActive(null); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Countdowns run against the clock, so a phone that slept shows the right time.
  const endsAt = useRef(0), leftRef = useRef(0), completeRef = useRef(null), expired = useRef(false);
  leftRef.current = left;
  const resting = mode === "rest", counting = mode === "time";
  const startCountdown = (next, total) => { leftRef.current = total; endsAt.current = Date.now() + total * 1000; setLeft(total); setMode(next); };
  useEffect(() => {
    if (mode === "work" || paused) return;
    endsAt.current = Date.now() + leftRef.current * 1000;
    // The set may end while the phone is locked: it was done in full then.
    if (mode === "time") W.keepActive(endsAt.current, () => completeRef.current(0));
    const id = setInterval(() => {
      const now = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000));
      if (now === leftRef.current) return;
      if (now >= 1 && now <= 3) say(String(now), lang, false);
      if (now === 0) {
        navigator.vibrate?.(200);
        if (mode === "time") { clearInterval(id); completeRef.current(0); return; }
        speak("session.speech.go"); setMode("work");
      }
      leftRef.current = now; setLeft(now);
    }, 200);
    return () => { clearInterval(id); W.keepActive(null); };
  }, [mode, set, i, paused, lang, speak]); // eslint-disable-line react-hooks/exhaustive-deps
  const startTimer = () => { expired.current = false; speak("session.speech.go"); startCountdown("time", seconds); };

  const finish = async () => {
    if (finishing.current) return;
    finishing.current = true;
    await new Promise((r) => setTimeout(r, 60)); // let the last set reach the store
    const summary = await W.finish();
    if (summary) speak("session.speech.done"); else location.hash = "#/plans";
  };
  const advance = () => {
    if (lastExercise) { finish(); return; }
    const e = list[i + 1];
    setI(i + 1); setSet(1); loadInputs(e); startCountdown("rest", restTotal);
    introduce("session.speech.restThenNext", e, restTotal);
  };
  /** A timed set ended early logs the time really done; without the timer, the target. */
  const complete = (remaining = left) => {
    // After a locked phone both the countdown and the workout clock may report the end.
    if (counting && remaining === 0) { if (expired.current) return; expired.current = true; }
    if (timing) W.recordSet(cur, 0, weightKg, counting ? Math.max(1, seconds - remaining) : seconds);
    else W.recordSet(cur, reps, weightKg);
    setDone(done + 1); navigator.vibrate?.(10);
    if (lastSet) { setMode("work"); advance(); return; }
    setSet(set + 1); startCountdown("rest", restTotal);
    speak(set + 1 >= cur.sets ? "session.speech.lastSetAfterRest" : "session.speech.restThenSet", restTotal, set + 1, cur.sets);
  };
  completeRef.current = complete;
  const skipSet = () => {
    if (lastSet) { advance(); return; }
    setSet(set + 1); setMode("work"); speak("session.speech.set", set + 1, cur.sets);
  };
  const previous = () => {
    const e = list[i - 1];
    setI(i - 1); setSet(1); setMode("work"); loadInputs(e);
    introduce("session.speech.next", e);
  };
  const step = unit === "kg" ? 2.5 : 5;
  const stepWeight = (d) => setWeightKg(toKg(Math.max(0, (Math.round(fromKg(weightKg, unit) / step) + d) * step), unit));
  const togglePause = () => { W.togglePause(); speak(paused ? "session.speech.resume" : "session.speech.paused"); };
  const machine = byId[cur.equipmentId];
  const ring = (total, label) => (
    <div className="rest-ring" role="timer">
      <svg viewBox="0 0 168 168"><circle cx="84" cy="84" r="78" /><circle className="on" cx="84" cy="84" r="78" pathLength="100"
        strokeDasharray="100" strokeDashoffset={100 - Math.min(100, (left / Math.max(total, left, 1)) * 100)} /></svg>
      <b>{left >= 60 ? clock(left) : left}</b><span>{label}</span>
    </div>
  );
  const info = timing && timingInfo(timing);
  const stepTime = (d) => setSeconds(Math.min(info.max, Math.max(info.min, seconds + d * info.step)));
  const weightStepper = (
    <Stepper label={t("workout.weight")} suffix={t(`unit.${unit}`)} value={trim(fromKg(weightKg, unit))} onStep={stepWeight}
             min={weightKg <= 0} onType={(v) => setWeightKg(Math.min(1000, Math.max(0, toKg(v, unit))))} />
  );

  return (
    <div className="guided">
      <header>
        <button className="icon-btn" onClick={() => setQuit(true)} aria-label={t("session.quit.title")}><Icon name="x" size={18} /></button>
        <div className="grow" style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 600, fontSize: 15 }}>{t(day.titleKey)}</div>
          <div className="caption muted mono">{done}/{total} {t("workout.sets")}</div>
        </div>
        <button className={`icon-btn ${voice ? "on" : ""}`} aria-pressed={voice} aria-label={t("web.guided.voice")}
                onClick={() => { setVoice(!voice); setVoiceState(!voice); }}><Icon name={voice ? "speaker" : "speakerOff"} size={20} /></button>
      </header>
      <div className="bar"><i style={{ width: `${(done / total) * 100}%` }} /></div>

      <div className="guided-body">
        <div className="guided-media">
          <Media key={cur.slug} slug={cur.slug} machine={machine} />
          <button className="info" onClick={() => setDetails(cur.slug)} aria-label={t("session.details")}>i</button>
        </div>
        <div className="guided-main">
          <div style={{ textAlign: "center" }}>
            <h1 className="machine-name" style={{ fontSize: 24, margin: 0 }}>{name(cur)}</h1>
            {machine && <div className="small muted">{nameOf(machine, lang)}</div>}
          </div>
          {resting ? (
            <>
              {ring(restTotal, t("session.rest"))}
              <div className="row" style={{ justifyContent: "center" }}>
                <button className="pick" onClick={() => { endsAt.current += 15000; setLeft(left + 15); }}>+15s</button>
                <button className="pick accent" onClick={() => { setMode("work"); speak("session.speech.go"); }}>{t("session.skipRest")}</button>
              </div>
              <div className="card row" style={{ padding: 12 }}>
                <ExerciseThumb slug={cur.slug} />
                <div className="grow"><div className="caption muted" style={{ fontWeight: 800 }}>{t("session.upNext")}</div><div className="title">{name(cur)}</div></div>
                <span className="small muted">{t("session.setOf", set, cur.sets)}</span>
              </div>
            </>
          ) : (
            <>
              {(cur.sets > 1 || !timing) && ( // one long effort has no sets to count
                <>
                  <div className="caption muted" style={{ textAlign: "center", fontWeight: 800 }}>{t("session.setOf", set, cur.sets)}</div>
                  <div className="set-pills">{Array.from({ length: cur.sets }, (_, k) => <i key={k} className={k + 1 < set ? "done" : k + 1 === set ? "now" : ""} />)}</div>
                </>
              )}
              {counting ? ring(seconds, t("session.timer.left")) : timing ? (
                <div className={`steppers ${usesWeight(cur.slug) && timing !== "cardio" ? "" : "one"}`}>
                  {usesWeight(cur.slug) && timing !== "cardio" && weightStepper}
                  <Stepper label={t("session.timer.time")} value={clock(seconds)} onStep={stepTime} min={seconds <= info.min} />
                </div>
              ) : (
                <div className="steppers">
                  {weightStepper}
                  <Stepper label={t("workout.reps")} value={String(reps)} onStep={(d) => setReps(Math.min(100, Math.max(1, reps + d)))}
                           min={reps <= 1} onType={(v) => setReps(Math.min(100, Math.max(1, Math.round(v))))} />
                </div>
              )}
            </>
          )}
          <div className="guided-controls">
            {mode === "work" && timing && (
              <div className="timer-actions">
                <button className="btn btn-primary" onClick={startTimer}><Icon name="resume" size={18} fill /> {t("session.timer.start")}</button>
                {/* Done without the timer, e.g. by the treadmill's own clock. */}
                <button className="btn btn-secondary" onClick={() => complete()} aria-label={t("session.doneSet")}><Icon name="check" size={22} /></button>
              </div>
            )}
            {!resting && !(mode === "work" && timing) && <button className="btn btn-primary" onClick={() => complete()}><Icon name="check" size={20} /> {t(lastSet && lastExercise ? "session.finishWorkout" : "session.doneSet")}</button>}
            <div className="ctl">
              <button disabled={i === 0} onClick={previous}><Icon name="back" size={18} />{t("session.previous")}</button>
              <button onClick={togglePause}><Icon name="pause" size={18} fill />{t("session.pause")}</button>
              <button onClick={skipSet}><Icon name="skip" size={18} />{t("session.skipSet")}</button>
              <button onClick={advance}><Icon name="forward" size={18} />{t("session.skipExercise")}</button>
            </div>
          </div>
          {!resting && next && <div className="caption muted ellipsis" style={{ textAlign: "center" }}>{t("session.upNext")}: {name(next)}</div>}
        </div>
      </div>

      {paused && !quit && (
        <div className="paused-cover">
          <Icon name="pause" size={56} fill style={{ color: "var(--accent)" }} />
          <div className="machine-name" style={{ color: "#fff" }}>{t("session.paused")}</div>
          <button className="btn btn-primary" style={{ maxWidth: 280 }} onClick={togglePause}><Icon name="resume" size={18} fill /> {t("session.resume")}</button>
          <button className="btn btn-tertiary" style={{ color: "#bbb" }} onClick={() => setQuit(true)}>{t("session.quit.title")}</button>
        </div>
      )}
      {quit && (
        <Sheet onClose={() => setQuit(false)}>
          <div className="dialog">
            <h2>{t("session.quit.title")}</h2>
            <div className="stack-sm" style={{ marginTop: 16 }}>
              <button className="btn btn-primary" onClick={finish}>{t("session.quit.save")}</button>
              <button className="btn btn-danger" onClick={() => { W.discard(); location.hash = "#/plans"; }}>{t("session.quit.discard")}</button>
              <button className="btn btn-secondary" onClick={() => setQuit(false)}>{t("common.cancel")}</button>
            </div>
          </div>
        </Sheet>
      )}
      {details && exercises[details] && (
        <Sheet title={exercises[details].n} onClose={() => setDetails(null)} closeLabel={t("common.close")}>
          <h2 className="h2" style={{ marginBottom: 12 }}>{t("detail.steps")}</h2>
          <ol className="steps">{exercises[details].i.map((s, k) => <li key={k}><span className="n">{k + 1}</span><span>{s}</span></li>)}</ol>
        </Sheet>
      )}
    </div>
  );
}

function Media({ slug, machine }) {
  const [failed, setFailed] = useState(false);
  if (hasVideo(slug) && !failed) {
    return <video className="video" src={videoURL(slug)} poster={posterURL(slug)} autoPlay loop muted playsInline onError={() => setFailed(true)} />;
  }
  return machine ? <Thumb equipment={machine} className="video" radius={16} /> : <div className="video" style={{ background: "var(--surface-high)" }} />;
}

function Stepper({ label, value, suffix, onStep, onType, min }) {
  const [text, setText] = useState(null);
  return (
    <div className="stepper">
      <div className="caption muted" style={{ fontWeight: 800 }}>{label}{suffix ? `, ${suffix}` : ""}</div>
      <div className="row" style={{ gap: 4 }}>
        <button onClick={() => onStep(-1)} disabled={min} aria-label={`${label} −`}>−</button>
        <input inputMode="decimal" aria-label={label} value={text ?? value} readOnly={!onType}
               onFocus={(e) => { if (!onType) return; setText(value); const el = e.target; setTimeout(() => el.select(), 0); }}
               onChange={(e) => setText(e.target.value)}
               onBlur={() => { if (!onType) return; const v = parseFloat((text ?? "").replace(",", ".")); if (!Number.isNaN(v)) onType(v); setText(null); }}
               onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} />
        <button onClick={() => onStep(1)} aria-label={`${label} +`}>+</button>
      </div>
    </div>
  );
}
