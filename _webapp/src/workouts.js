// Workout log: same model and Firestore layout as the iOS app
// (users/{uid}/workouts/{id}, weights stored in kg).
import { useCallback, useEffect, useRef, useState } from "react";
import { collection, deleteDoc, doc, getDocs, limit, orderBy, query, setDoc, Timestamp } from "firebase/firestore";
import { db } from "./firebase.js";
import { timingInfo, timingOf } from "./timing.js";

export const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).toUpperCase();
export const LB = 2.2046226218;
export const fromKg = (kg, unit) => (unit === "lb" ? kg * LB : kg);
export const toKg = (v, unit) => (unit === "lb" ? v / LB : v);
export const trim = (n) => String(Math.round(n * 10) / 10);

export const AUTO_STOP_KEY = "workout.autoStopMinutes";
export const AUTO_STOP_CHOICES = [15, 20, 33, 45, 60, 90, 0];
export function autoStopMinutes() {
  try { const v = localStorage.getItem(AUTO_STOP_KEY); return v === null ? 33 : +v; } catch { return 33; }
}

// ----- Model helpers (plain objects, dates as ms) -----
const firstTime = (slug) => (timingOf(slug) ? { reps: 0, seconds: timingInfo(timingOf(slug)).defaultSeconds } : { reps: 10 });
const keepSeconds = (s) => (s?.seconds != null ? { seconds: s.seconds } : {});
/** The next set: the same numbers as `prev`; without one, 10 reps or the usual time. */
export const newSet = (prev, unilateral, slug) => ({
  id: uuid(), ...(prev ? { reps: prev.reps, ...keepSeconds(prev) } : firstTime(slug)), weightKg: prev?.weightKg ?? 0, done: false,
  ...(unilateral ? { side: prev?.side === "left" ? "right" : prev?.side === "right" ? "left" : "left" } : {}),
});
/** One empty set; the last time's numbers show as a hint, not copied in. */
export function newExercise(slug, equipmentId) {
  return { id: uuid(), slug, equipmentId: equipmentId ?? null, sets: [newSet(null, false, slug)], unilateral: false };
}
export const completedSets = (ex) => ex.sets.filter((s) => s.done).length;
export const exVolume = (ex) => ex.sets.filter((s) => s.done).reduce((a, s) => a + s.reps * s.weightKg, 0);
export const totalSets = (w) => w.exercises.reduce((a, e) => a + completedSets(e), 0);
export const totalVolume = (w) => w.exercises.reduce((a, e) => a + exVolume(e), 0);

export function pausedTime(w, end) {
  const running = w.pausedAt ? Math.max(0, end - w.pausedAt) : 0;
  return (w.pausedSeconds ?? 0) * 1000 + running;
}
/** Training time in seconds: start to finish (or now) minus pauses. */
export function duration(w, now = Date.now()) {
  const end = w.finishedAt ?? now;
  return Math.max(0, (end - w.startedAt - pausedTime(w, end)) / 1000);
}
/** Same estimate as the iOS app (MET 3.5, at least 1.5 min per set). */
export function kcal(w, bodyWeightKg, now) {
  if (w.caloriesKcal != null) return w.caloriesKcal;
  const sets = totalSets(w);
  if (!sets) return 0;
  // A timed set takes at least its own time.
  const least = w.exercises.flatMap((e) => e.sets).filter((s) => s.done).reduce((a, s) => a + Math.max(1.5, (s.seconds ?? 0) / 60), 0);
  const minutes = Math.max(duration(w, now) / 60, least);
  return 3.5 * 3.5 * (w.bodyWeightKg ?? bodyWeightKg ?? 70) / 200 * minutes;
}

// Personal records: best set per exercise (e1RM when weighted, else reps or time).
const e1rm = (kg, reps) => (kg <= 0 || reps <= 0 ? 0 : reps === 1 ? kg : kg * (1 + reps / 30));
const weighted = (b) => b.weightKg > 0 && b.seconds == null;
const score = (b) => (weighted(b) ? e1rm(b.weightKg, b.reps) : b.seconds ?? b.reps);
export const better = (a, b) => (weighted(a) !== weighted(b) ? weighted(a) : score(a) > score(b));
export function bests(w) {
  const out = {};
  for (const ex of w.exercises) for (const s of ex.sets) {
    if (!s.done || (s.seconds ?? s.reps) <= 0) continue;
    if (timingOf(ex.slug) && s.seconds == null) continue; // "Treadmill, 15 reps" is no record
    const c = { weightKg: s.weightKg, reps: s.reps, ...keepSeconds(s), setId: s.id };
    if (!out[ex.slug] || better(c, out[ex.slug])) out[ex.slug] = c;
  }
  return out;
}
/** Slugs whose best set in `w` beats every earlier workout (first time isn't a record). */
export function newRecords(w, previous) {
  const before = {};
  for (const p of previous) for (const [slug, b] of Object.entries(bests(p))) {
    if (!before[slug] || better(b, before[slug])) before[slug] = b;
  }
  return Object.entries(bests(w)).filter(([slug, b]) => before[slug] && better(b, before[slug])).map(([s]) => s);
}

// ----- Firestore mapping (identical fields to WorkoutLog.firestoreData) -----
function toFirestore(w) {
  return {
    startedAt: new Date(w.startedAt),
    finishedAt: w.finishedAt ? new Date(w.finishedAt) : null,
    title: w.title ?? "",
    totalVolume: totalVolume(w),
    totalSets: totalSets(w),
    durationSeconds: duration(w),
    caloriesKcal: w.caloriesKcal ?? null,
    pausedSeconds: w.pausedSeconds ?? 0,
    bodyWeightKg: w.bodyWeightKg ?? null,
    review: w.review ?? null,
    exercises: w.exercises.map((e) => ({
      id: e.id, slug: e.slug, equipmentId: e.equipmentId ?? null, unilateral: !!e.unilateral,
      sets: e.sets.map((s) => ({ id: s.id, reps: s.reps, weightKg: s.weightKg, done: s.done, ...keepSeconds(s), ...(s.side ? { side: s.side } : {}) })),
    })),
  };
}
const ms = (v) => (v instanceof Timestamp ? v.toMillis() : v?.seconds != null ? v.seconds * 1000 : v ? +new Date(v) : null);
function fromFirestore(id, d) {
  return {
    id, startedAt: ms(d.startedAt) ?? Date.now(), finishedAt: ms(d.finishedAt), title: d.title ?? "",
    caloriesKcal: d.caloriesKcal ?? null, bodyWeightKg: d.bodyWeightKg ?? null, pausedSeconds: d.pausedSeconds ?? 0,
    review: d.review ?? null,
    exercises: (d.exercises ?? []).map((e) => ({
      id: e.id ?? uuid(), slug: e.slug, equipmentId: e.equipmentId ?? null, unilateral: !!e.unilateral,
      sets: (e.sets ?? []).map((s) => ({ id: s.id ?? uuid(), reps: s.reps ?? 0, weightKg: s.weightKg ?? 0, done: !!s.done, ...keepSeconds(s), ...(s.side ? { side: s.side } : {}) })),
    })),
  };
}

// ----- Store hook -----
export function useWorkoutStore(user, bodyWeightKg) {
  const uid = user?.uid;
  const key = uid ? `activeWorkout.v1.${uid}` : null;
  const [active, setActive] = useState(null);
  const [history, setHistory] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [lastFinished, setLastFinished] = useState(null); // { workout, newRecords }
  const [autoStopped, setAutoStopped] = useState(null);   // { minutes, saved }
  const historyRef = useRef(history); historyRef.current = history;
  const activeRef = useRef(null);
  const col = uid && db ? collection(db, "users", uid, "workouts") : null;

  useEffect(() => {
    setActive(null); setHistory([]); setLoaded(false);
    if (!key) return;
    try { const raw = localStorage.getItem(key); if (raw) setActive(JSON.parse(raw)); } catch {}
    if (!col) { setLoaded(true); return; }
    getDocs(query(col, orderBy("startedAt", "desc"), limit(200)))
      .then((snap) => setHistory(snap.docs.map((d) => fromFirestore(d.id, d.data()))))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const persist = useCallback((w) => {
    if (!key) return;
    try { w ? localStorage.setItem(key, JSON.stringify(w)) : localStorage.removeItem(key); } catch {}
  }, [key]);

  activeRef.current = active;

  /** Every change counts as activity for auto-stop. */
  const mutate = useCallback((fn) => {
    setActive((cur) => {
      if (!cur) return cur;
      const next = { ...fn(cur), lastActivityAt: Date.now() };
      activeRef.current = next;
      persist(next);
      return next;
    });
  }, [persist]);

  const start = useCallback((title = "") => {
    const w = { id: uuid(), startedAt: Date.now(), finishedAt: null, title, exercises: [], pausedSeconds: 0, pausedAt: null, lastActivityAt: Date.now() };
    persist(w); setActive(w);
  }, [persist]);

  const lastPerformance = useCallback((slug) => {
    for (const w of historyRef.current) {
      const m = w.exercises.find((e) => e.slug === slug && completedSets(e) > 0);
      if (m) return m;
    }
    return null;
  }, []);

  const addExercise = useCallback((slug, equipmentId) =>
    mutate((w) => ({ ...w, exercises: [...w.exercises, newExercise(slug, equipmentId)] })), [mutate]);
  const updateExercise = useCallback((ex) =>
    mutate((w) => ({ ...w, exercises: w.exercises.map((e) => (e.id === ex.id ? ex : e)) })), [mutate]);
  const removeExercise = useCallback((id) =>
    mutate((w) => ({ ...w, exercises: w.exercises.filter((e) => e.id !== id) })), [mutate]);
  /** Guided session: the next open set of this exercise is done. */
  const recordSet = useCallback((planned, reps, weightKg, seconds) => mutate((w) => {
    const values = { reps, weightKg, ...(seconds != null ? { seconds } : {}) };
    const ex = w.exercises.find((e) => e.slug === planned.slug);
    if (!ex) {
      const sets = Array.from({ length: planned.sets }, (_, i) => ({ id: uuid(), ...values, done: i === 0 }));
      return { ...w, exercises: [...w.exercises, { id: uuid(), slug: planned.slug, equipmentId: planned.equipmentId ?? null, unilateral: false, sets }] };
    }
    const i = ex.sets.findIndex((s) => !s.done);
    const sets = i < 0 ? [...ex.sets, { id: uuid(), ...values, done: true }]
      : ex.sets.map((s, j) => (j === i ? { ...s, ...values, done: true } : s));
    return { ...w, exercises: w.exercises.map((e) => (e.id === ex.id ? { ...ex, sets } : e)) };
  }), [mutate]);
  /** A timed set is running until `until` (ms): no auto-stop before that.
   *  `onExpired` logs it when the phone was locked past its end. */
  const timedSet = useRef(null);
  const keepActive = useCallback((until, onExpired) => { timedSet.current = until ? { until, onExpired } : null; }, []);
  const setTitle = useCallback((title) => mutate((w) => ({ ...w, title })), [mutate]);
  const togglePause = useCallback(() => mutate((w) => (w.pausedAt
    ? { ...w, pausedSeconds: (w.pausedSeconds ?? 0) + Math.max(0, Date.now() - w.pausedAt) / 1000, pausedAt: null }
    : { ...w, pausedAt: Date.now() })), [mutate]);
  const discard = useCallback(() => { persist(null); setActive(null); }, [persist]);

  const save = useCallback(async (w) => {
    if (col) await setDoc(doc(col, w.id), toFirestore(w));
  }, [col]);

  /** Finish and save. Exercises with no done set are dropped; empty workouts are discarded. */
  const finish = useCallback(async (endAt) => {
    let w = activeRef.current;
    if (!w) return null;
    const exercises = w.exercises.filter((e) => completedSets(e) > 0);
    if (!exercises.length) { discard(); return null; }
    const finishedAt = Math.max(endAt ?? Date.now(), w.startedAt);
    let pausedSeconds = w.pausedSeconds ?? 0;
    if (w.pausedAt) pausedSeconds += Math.max(0, finishedAt - w.pausedAt) / 1000;
    w = { ...w, exercises, finishedAt, pausedSeconds, pausedAt: null, bodyWeightKg: bodyWeightKg ?? null };
    w.caloriesKcal = Math.round(kcal({ ...w, caloriesKcal: null }, bodyWeightKg));
    delete w.lastActivityAt;
    const previous = historyRef.current;
    const summary = { workout: w, newRecords: newRecords(w, previous) };
    setHistory([w, ...previous]);
    discard();
    setLastFinished(summary);
    save(w).catch(() => {});
    return summary;
  }, [bodyWeightKg, discard, save]);

  /** A finished workout added afterwards (log past workout). */
  const logPast = useCallback(async (w) => {
    const finished = { ...w, caloriesKcal: Math.round(kcal({ ...w, caloriesKcal: null }, bodyWeightKg)), bodyWeightKg: bodyWeightKg ?? null };
    setHistory((h) => [finished, ...h].sort((a, b) => b.startedAt - a.startedAt));
    save(finished).catch(() => {}); // Firestore queues it when offline
  }, [bodyWeightKg, save]);

  const remove = useCallback(async (w) => {
    setHistory((h) => h.filter((x) => x.id !== w.id));
    if (col) await deleteDoc(doc(col, w.id)).catch(() => {});
  }, [col]);

  // Auto-stop: nothing logged for the chosen time → saved ending at the last activity.
  useEffect(() => {
    if (!active) return;
    const check = async () => {
      const minutes = autoStopMinutes();
      if (!minutes || active.pausedAt) return;
      const running = timedSet.current;
      if (running) { if (running.until <= Date.now()) running.onExpired(); return; }
      const last = active.lastActivityAt ?? active.startedAt;
      if (Date.now() - last < minutes * 60_000) return;
      const summary = await finish(last);
      setAutoStopped({ minutes, saved: !!summary });
      setLastFinished(null);
    };
    check();
    const id = setInterval(check, 60_000);
    const onVis = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVis); };
  }, [active, finish]);

  return { active, history, loaded, lastFinished, setLastFinished, autoStopped, setAutoStopped,
           start, addExercise, updateExercise, removeExercise, recordSet, keepActive, setTitle, togglePause, discard, finish,
           logPast, remove, lastPerformance };
}
