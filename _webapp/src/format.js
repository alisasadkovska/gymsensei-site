// Dates and numbers for workout screens, in the app language.
import { duration, totalVolume, fromKg, trim } from "./workouts.js";

const cap = (s) => (s ? s[0].toLocaleUpperCase() + s.slice(1) : s);
export const weekday = (ms, lang) => cap(new Intl.DateTimeFormat(lang, { weekday: "long" }).format(ms));
export const dayNum = (ms, lang) => new Intl.DateTimeFormat(lang, { day: "numeric" }).format(ms);
export const monthShort = (ms, lang) => new Intl.DateTimeFormat(lang, { month: "short" }).format(ms).replace(".", "");
export const timeOf = (ms, lang) => new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit" }).format(ms);
export const startTitle = (ms, lang) => cap(new Intl.DateTimeFormat(lang, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(ms));

/** The user's own title, else the weekday ("Friday"). */
export function headline(w, lang) {
  const t = (w.title ?? "").trim();
  return t && t !== startTitle(w.startedAt, lang) ? t : weekday(w.startedAt, lang);
}

/** "52 min" / "1 h 05 min". */
export function durationText(w, t) {
  const minutes = Math.max(1, Math.floor(duration(w) / 60));
  return minutes < 60 ? t("plan.minutes", minutes) : t("workout.duration.hours", Math.floor(minutes / 60), String(minutes % 60).padStart(2, "0"));
}

/** "09:12 – 10:04 · 52 min" */
export function timeLine(w, t, lang) {
  return w.finishedAt ? `${timeOf(w.startedAt, lang)} – ${timeOf(w.finishedAt, lang)} · ${durationText(w, t)}` : timeOf(w.startedAt, lang);
}

/** Volume for a stat tile: "2450", "12.3k", or "—". */
export function volumeValue(w, unit) {
  const v = totalVolume(w);
  if (v <= 0) return "—";
  const u = fromKg(v, unit);
  return u >= 10000 ? `${(u / 1000).toFixed(1)}k` : String(Math.round(u));
}

/** Running clock "12:04" / "1:02:09". */
export function clock(seconds) {
  const s = Math.floor(seconds), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? h + ":" : ""}${mm}:${String(r).padStart(2, "0")}`;
}

export const weightText = (kg, unit, t) => `${trim(fromKg(kg, unit))} ${t(`unit.${unit}`)}`;
