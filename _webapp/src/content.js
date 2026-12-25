import { MEDIA_URL } from "./config.js";

const base = import.meta.env.BASE_URL;
export const CATEGORIES = ["machine_pin", "machine_plate", "cable", "free_weights",
  "benches_racks", "bodyweight", "bodyweight_station", "cardio", "functional"];

let equipmentPromise;
export function loadEquipment() {
  equipmentPromise ??= fetch(`${base}data/equipment.json?v=${__BUILD__}`).then((r) => r.json());
  return equipmentPromise;
}
const exercisePromises = {};
export function loadExercises(lang) {
  exercisePromises[lang] ??= fetch(`${base}data/exercises.${lang}.json?v=${__BUILD__}`).then((r) => r.json());
  return exercisePromises[lang];
}

export const nameOf = (e, lang) => e?.i18n?.[lang] ?? e?.name ?? "";
export const posterSlug = (e) => e.poster ?? (e.coverage === "direct" ? e.movekit[0] : null);
export const posterURL = (slug) => (slug ? `${MEDIA_URL}posters/${slug}.jpg` : null);
export const videoURL = (slug) => `${MEDIA_URL}videos/${slug}.mp4`;
export const hasVideo = (slug) => !slug.startsWith("gen-");
export const muscleKey = (m) => `muscle.${m.toLowerCase()}`;

/** Primary muscles of every exercise for this machine, in order, no repeats. */
export function musclesFor(e, exercises) {
  const out = [];
  for (const s of [...e.movekit, ...e.movekit_fallback]) {
    for (const m of exercises?.[s]?.p ?? []) if (!out.includes(m)) out.push(m);
  }
  return out;
}
