// Plan generator: a line-by-line port of PlanService.swift / WorkoutPlan.swift,
// so the same gym and choices give the same kind of plan on the web and iPhone.
import { uuid } from "./workouts.js";
import { catalogueId, libraryCards } from "./cards.js";
import { planTiming, timed, timingInfo, timingOf } from "./timing.js";
import rules from "./app-rules.json";

/** Only people who have these in their gym or favourites get them in a plan. */
const OWNERS_ONLY = new Set(rules.ownersOnly);
/** Skill moves, Olympic lifts, warm-ups: never in a generated plan. */
const MANUAL_ONLY = new Set(rules.manualOnly);

export const PLAN_GOALS = ["strength", "hypertrophy", "endurance"];
export const SPLITS = ["full_body", "upper_lower", "push_pull_legs"];
export const SPLIT_MIN_DAYS = { full_body: 1, upper_lower: 2, push_pull_legs: 3 };
export const SESSION_OPTIONS = [30, 45, 60, 75, 90];
export const FOCUS_MUSCLES = ["Chest", "Back", "Shoulders", "Trapezius", "Biceps", "Triceps",
  "Forearms", "Core", "Glutes", "Quadriceps", "Hamstrings", "Calves"];
export const FITNESS_GOALS = ["build_muscle", "get_stronger", "lose_weight", "general_fitness"];
export const planGoalOf = (g) => ({ get_stronger: "strength", build_muscle: "hypertrophy" }[g] ?? "endurance");
export const includesCardio = (g) => g === "lose_weight" || g === "general_fitness";

const PRESCRIPTION = { strength: { sets: 4, reps: 6 }, hypertrophy: { sets: 3, reps: 10 }, endurance: { sets: 3, reps: 15 } };
const MINUTES_PER_EXERCISE = { strength: 10, hypertrophy: 8, endurance: 6.5 };
export const REST_SECONDS = { strength: 180, hypertrophy: 90, endurance: 45 };

export function exerciseBudget(minutes, goal) {
  return Math.min(Math.max(Math.round((minutes - 6) / MINUTES_PER_EXERCISE[goal]), 3), 10);
}

// ----- Day templates -----
const SLOTS = {
  full_body: ["Quadriceps", "Chest", "Back", "Hamstrings", "Shoulders", "Core", "Glutes", "Triceps", "Biceps", "Calves"],
  upper: ["Chest", "Back", "Shoulders", "Back", "Triceps", "Biceps", "Trapezius", "Core", "Forearms"],
  lower: ["Quadriceps", "Hamstrings", "Glutes", "Calves", "Core", "Quadriceps", "Hamstrings"],
  push: ["Chest", "Shoulders", "Chest", "Triceps", "Triceps", "Shoulders", "Core"],
  pull: ["Back", "Back", "Trapezius", "Biceps", "Biceps", "Forearms", "Core"],
  legs: ["Quadriceps", "Hamstrings", "Glutes", "Calves", "Quadriceps", "Core"],
};
function balanceCore(template, dayIndex) {
  switch (template) {
    case "full_body": return [dayIndex % 2 === 0 ? "Quadriceps" : "Hamstrings", "Back", "Chest"];
    case "upper": return ["Back", "Chest"];
    case "lower": return Math.floor(dayIndex / 2) % 2 === 0 ? ["Quadriceps", "Hamstrings"] : ["Hamstrings", "Quadriceps"];
    case "push": return ["Chest", "Shoulders"];
    case "pull": return ["Back"];
    default: return ["Quadriceps", "Hamstrings"];
  }
}
function dayTemplates(split, days) {
  const cycle = { full_body: ["full_body"], upper_lower: ["upper", "lower"], push_pull_legs: ["push", "pull", "legs"] }[split];
  return Array.from({ length: days }, (_, i) => cycle[i % cycle.length]);
}

// ----- Pool: lower priority wins; gym equipment is 0-2, everything else 3+ -----
function exercisePool({ equipment, exercises, favorites, gymIds, priorityEquipment = [] }) {
  const byId = Object.fromEntries([...equipment, ...libraryCards(equipment, exercises)].map((e) => [e.equipment_id, e]));
  const gym = new Set(gymIds), favs = new Set(favorites), seen = new Set(), out = [];
  const append = (e, priority) => {
    if (!e) return;
    const isMachine = ["machine_pin", "machine_plate", "cable"].includes(e.category);
    for (const slug of [...e.movekit, ...e.movekit_fallback]) {
      if (!exercises[slug] || seen.has(slug)) continue;
      seen.add(slug);
      out.push({ slug, equipmentId: catalogueId(e), category: e.category, priority, isMachine, inGym: gym.has(catalogueId(e)) });
    }
  };
  for (const id of priorityEquipment) if (gym.has(id)) append(byId[id], 0);
  for (const id of gymIds) append(byId[id], favs.has(id) ? 1 : 2);
  for (const id of favorites) if (!gym.has(id)) append(byId[id], 3);
  // Bodyweight and functional moves need no gym, so they always fill gaps.
  for (const e of equipment) {
    if ((e.category === "bodyweight_station" || e.category === "functional") && !OWNERS_ONLY.has(e.equipment_id)) append(e, 4);
  }
  if (out.length < 12) for (const e of equipment) append(e, 6);
  return out;
}

function choose({ muscle, pool, exercises, excluding, deprioritising, preferNonMachine, cardio = false }) {
  const compare = (a, b) => {
    if (a.inGym !== b.inGym) return a.inGym ? -1 : 1;
    if (preferNonMachine && a.isMachine !== b.isMachine) return a.isMachine ? 1 : -1;
    const ra = deprioritising.has(a.slug) ? 1 : 0, rb = deprioritising.has(b.slug) ? 1 : 0;
    return ra - rb || a.priority - b.priority;
  };
  let best = null;
  for (const c of pool) {
    // Only exercises with an animation (gen-* guides have none).
    if (excluding.has(c.slug) || MANUAL_ONLY.has(c.slug) || c.slug.startsWith("gen-")) continue;
    if ((timingOf(c.slug) === "cardio") !== cardio) continue;
    // Any cardio can stand in for another. Sprints on a rower or a bike train no muscle slot.
    if (!cardio && (c.category === "cardio" || !exercises[c.slug].p.includes(muscle))) continue;
    if (!best || compare(c, best) < 0) best = c;
  }
  return best;
}

const NONE = new Set();
const planExercise = (pick, sets, reps) => ({ id: uuid(), slug: pick.slug, equipmentId: pick.equipmentId, sets, reps });

/** content = { equipment, exercises, favorites, gymIds } */
export function generatePlan(content, { goal, daysPerWeek, sessionMinutes = 60, split, name = "", emphasis = [],
                                        priorityEquipment = [], cardio = false, maxDays = 7, splits = SPLITS }) {
  const { exercises } = content;
  const days = Math.min(Math.max(daysPerWeek, 1), maxDays);
  let resolved = splits.includes(split) ? split : "full_body";
  if (SPLIT_MIN_DAYS[resolved] > days) resolved = "full_body";
  const minutes = SESSION_OPTIONS.includes(sessionMinutes) ? sessionMinutes : 60;
  const budget = exerciseBudget(minutes, goal);
  const cardioSlot = cardio && budget > 3 ? 1 : 0;
  const liftBudget = budget - cardioSlot;
  const pool = exercisePool({ ...content, priorityEquipment });
  const { sets, reps } = PRESCRIPTION[goal];
  const emphasised = [...new Set(emphasis)].slice(0, 4);
  const emphasisSets = Math.min(sets + 1, 5);
  const usedInPlan = new Set();

  const planDays = dayTemplates(resolved, days).map((template, dayIndex) => {
    const list = [], today = new Set();
    let machines = 0;
    // Balance first, then the emphasis, then the rest of the template.
    const core = balanceCore(template, dayIndex);
    const extra = emphasised.filter((m) => template === "full_body" || SLOTS[template].includes(m));
    const rest = [...SLOTS[template]];
    for (const m of core) { const i = rest.indexOf(m); if (i >= 0) rest.splice(i, 1); }
    for (const muscle of [...core, ...extra, ...rest]) {
      if (list.length >= liftBudget) break;
      // Keep roughly a third of the session off the machines.
      const preferNonMachine = list.length >= 2 && machines / list.length > 0.62;
      const pick = choose({ muscle, pool, exercises, excluding: today, deprioritising: usedInPlan, preferNonMachine });
      if (!pick) continue;
      today.add(pick.slug); usedInPlan.add(pick.slug);
      if (pick.isMachine) machines += 1;
      list.push(timed(planExercise(pick, emphasised.includes(muscle) ? emphasisSets : sets, reps), goal));
    }
    // Thin gym: top up rather than a two-move day.
    const least = Math.min(3, liftBudget);
    for (const muscle of SLOTS[template]) {
      if (list.length >= least) break;
      const pick = choose({ muscle, pool, exercises, excluding: today, deprioritising: NONE, preferNonMachine: false });
      if (!pick) continue;
      today.add(pick.slug);
      list.push(timed(planExercise(pick, sets, reps), goal));
    }
    if (cardioSlot) {
      // A steady effort, not sprints, to finish on.
      const c = pool.find((x) => x.category === "cardio" && timingOf(x.slug) === "cardio" && !today.has(x.slug));
      if (c) list.push(timed(planExercise(c, 1, 0), goal));
    }
    return { id: uuid(), titleKey: `plan.day.${template}`, exercises: list };
  });
  return { id: uuid(), name, goal, daysPerWeek: days, sessionMinutes: minutes, split: resolved, days: planDays, createdAt: Date.now() };
}

/** Another exercise for the same main muscle, not used elsewhere in the plan. */
export function swapExercise(content, plan, dayId, exerciseId) {
  const current = plan.days.find((d) => d.id === dayId)?.exercises.find((e) => e.id === exerciseId);
  const muscle = content.exercises[current?.slug]?.p[0];
  if (!muscle) return plan;
  const excluding = new Set(plan.days.flatMap((d) => d.exercises.map((e) => e.slug)));
  const pick = choose({ muscle, pool: exercisePool(content), exercises: content.exercises, excluding, deprioritising: NONE, preferNonMachine: false,
                        cardio: planTiming(current) === "cardio" });
  if (!pick) return plan;
  // Same number of sets; reps or time to suit the new exercise.
  const next = ({ id, sets, reps }) => timed({ id, slug: pick.slug, equipmentId: pick.equipmentId, sets,
    reps: reps > 0 ? reps : PRESCRIPTION[plan.goal]?.reps ?? 10 }, plan.goal);
  return { ...plan, days: plan.days.map((d) => (d.id !== dayId ? d : { ...d,
    exercises: d.exercises.map((e) => (e.id === exerciseId ? next(e) : e)) })) };
}

export const dayMinutes = (day) => 6 + day.exercises.reduce((a, e) => a + 2
  + (planTiming(e) === "cardio" ? Math.floor((e.seconds ?? timingInfo("cardio").defaultSeconds) / 60) : e.sets * 2), 0);
export const uniqueExercises = (plan) => {
  const seen = new Set();
  return plan.days.flatMap((d) => d.exercises).filter((e) => !seen.has(e.slug) && seen.add(e.slug));
};
export const weeklySets = (plan) => plan.days.reduce((a, d) => a + d.exercises.reduce((b, e) => b + e.sets, 0), 0);
/** More days → a split that gives each muscle group room to recover. */
export const splitForDays = (days, splits = SPLITS) =>
  days >= 5 && splits.includes("push_pull_legs") ? "push_pull_legs" : days >= 4 && splits.includes("upper_lower") ? "upper_lower" : "full_body";
