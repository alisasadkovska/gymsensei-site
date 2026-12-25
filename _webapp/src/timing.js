// Exercises measured in time instead of reps, as in ExerciseTiming.swift.
// The lists come from the iOS project (npm run prep), so both apps agree.
import rules from "./app-rules.json";
import { clock } from "./clock.js";

const cardio = new Set(rules.cardio), hold = new Set(rules.hold), interval = new Set(rules.interval), loaded = new Set(rules.loaded);

/** "cardio" (minutes), "hold" or "interval" (seconds); null counts reps. */
export const timingOf = (slug) => (cardio.has(slug) ? "cardio" : hold.has(slug) ? "hold" : interval.has(slug) ? "interval" : null);
export const usesWeight = (slug) => !timingOf(slug) || loaded.has(slug);

const CARDIO = { defaultSeconds: 600, step: 60, min: 60, max: 10800, perUnit: 60, unitKey: "unit.min", columnKey: "workout.time.min" };
const SHORT = { defaultSeconds: 30, step: 5, min: 5, max: 1800, perUnit: 1, unitKey: "unit.sec", columnKey: "workout.time.sec" };
export const timingInfo = (timing) => (timing === "cardio" ? CARDIO : SHORT);

/** "10 min", "30 s" */
export function shortTime(timing, seconds, t) {
  const { perUnit, unitKey } = timingInfo(timing);
  return `${Math.round((seconds / perUnit) * 10) / 10} ${t(unitKey)}`;
}
/** "30 seconds", "1 minute 30 seconds" in the app language, for the voice. */
export function spokenTime(seconds, lang) {
  const part = (value, unit) => new Intl.NumberFormat(lang, { style: "unit", unit, unitDisplay: "long" }).format(value);
  const m = Math.floor(seconds / 60), s = seconds % 60;
  return [m && part(m, "minute"), (s || !m) && part(s, "second")].filter(Boolean).join(" ");
}

// ----- Plan exercises -----
/** Nil when it counts reps. A finisher saved as "time" stays cardio. */
export const planTiming = (e) => timingOf(e.slug) ?? (e.reps === 0 ? "cardio" : null);
/** Time instead of reps where needed, one set for cardio. Also fixes older plans. */
export function timed(e, goal) {
  const timing = planTiming(e);
  if (!timing) return e;
  return { ...e, reps: 0, sets: timing === "cardio" ? 1 : e.sets,
           seconds: e.seconds ?? (timing === "cardio" && goal === "endurance" ? 900 : timingInfo(timing).defaultSeconds) };
}
/** "3×10", "3×30 s", "10 min" */
export function prescription(e, t) {
  const timing = planTiming(e);
  if (!timing) return `${e.sets}×${e.reps}`;
  const time = shortTime(timing, e.seconds ?? timingInfo(timing).defaultSeconds, t);
  return e.sets > 1 ? `${e.sets}×${time}` : time;
}

// ----- Logged exercises -----
/** How its sets are timed; null for reps, also for cardio logged with reps in the past. */
export const loggedTiming = (ex) => (ex.sets.some((s) => s.seconds != null) ? timingOf(ex.slug) ?? "cardio" : null);
/** "3 × 0:30" or "10:00", from the completed sets. */
export function timeText(ex) {
  const done = ex.sets.filter((s) => s.done), first = clock(done[0]?.seconds ?? 0);
  return done.length > 1 ? `${done.length} × ${first}` : first;
}
