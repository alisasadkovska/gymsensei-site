// Library cards that aren't gym equipment, as in BodyweightGroup.swift and
// ActivityCard.swift: floor work by body part, running, cycling and swimming.
// Scans, gyms, plans and the server keep using bodyweight_floor.
export const FLOOR = "bodyweight_floor";

const GROUPS = [
  ["core", "crunches", { en: "Abs & Core", de: "Bauch & Rumpf", es: "Abdomen y core", fr: "Abdos et gainage", uk: "Прес і кор" }],
  ["push", "push-up", { en: "Chest, Shoulders & Triceps", de: "Brust, Schultern & Trizeps", es: "Pecho, hombros y tríceps", fr: "Pectoraux, épaules et triceps", uk: "Груди, плечі й трицепс" }],
  ["back", "pull-ups", { en: "Back & Biceps", de: "Rücken & Bizeps", es: "Espalda y bíceps", fr: "Dos et biceps", uk: "Спина й біцепс" }],
  ["legs", "bodyweight-squat", { en: "Legs", de: "Beine", es: "Piernas", fr: "Jambes", uk: "Ноги" }],
  ["glutes", "glute-bridge", { en: "Glutes & Hamstrings", de: "Po & Beinbeuger", es: "Glúteos e isquiotibiales", fr: "Fessiers et ischio-jambiers", uk: "Сідниці й біцепс стегна" }],
  ["cardio", "burpee", { en: "Full Body & Cardio", de: "Ganzkörper & Cardio", es: "Cuerpo completo y cardio", fr: "Corps entier et cardio", uk: "Усе тіло й кардіо" }],
  ["stretch", "abdominals-stretch-variation-one", { en: "Stretching", de: "Dehnen", es: "Estiramientos", fr: "Étirements", uk: "Розтяжка" }],
];
/** Exercises whose first muscle would put them in the wrong group. */
const OVERRIDES = {
  "abdominals-stretch-variation-one": "stretch", "abdominals-stretch-variation-two": "stretch",
  "abdominals-stretch-variation-three": "stretch", "abdominals-stretch-variation-four": "stretch",
  "bodyweight-spinal-jefferson-curl": "stretch", "romanian-deadlift-hamstring-sweeps": "stretch",
  "bodyweight-deadlift": "glutes", "box-jump": "cardio", burpee: "cardio", "jump-squats": "cardio",
  "jumping-jack": "cardio", "mountain-climber": "cardio", "shadow-boxing": "cardio", "inverted-row": "back",
};
function groupOf(slug, muscles) {
  if (OVERRIDES[slug]) return OVERRIDES[slug];
  switch (muscles[0]) {
    case "Chest": case "Shoulders": case "Triceps": return "push";
    case "Back": case "Trapezius": case "Biceps": case "Forearms": return "back";
    case "Quadriceps": case "Calves": case "Adductors": case "Tibialis": return "legs";
    // Squats and lunges list the glutes first, but belong with legs.
    case "Glutes": case "Hamstrings": return muscles.includes("Quadriceps") ? "legs" : "glutes";
    default: return "core";
  }
}

const ACTIVITIES = [
  ["running", ["running-intervals", "tempo-run", "long-run", "trail-run", "hiking", "running-cooldown"],
    { en: "Running & Hiking", de: "Laufen & Wandern", es: "Correr y senderismo", fr: "Course et randonnée", uk: "Біг і походи" }],
  ["cycling", ["steady-state-ride", "cycling-intervals", "cycling-sprint", "hill-climb-repeats", "cycling-warmup", "cycling-cooldown"],
    { en: "Cycling", de: "Radfahren", es: "Ciclismo", fr: "Vélo", uk: "Велосипед" }],
  ["swimming", ["freestyle-swim", "breaststroke-swim", "backstroke-swim", "butterfly-swim", "swim-kick-drill", "swim-pull-drill", "swim-sprint-intervals"],
    { en: "Swimming", de: "Schwimmen", es: "Natación", fr: "Natation", uk: "Плавання" }],
];

const card = (id, names, category, poster, movekit) =>
  ({ equipment_id: id, name: names.en, i18n: names, category, poster, movekit, movekit_fallback: [], coverage: "direct", card: true });

export function libraryCards(equipment, exercises) {
  const floor = equipment.find((e) => e.equipment_id === FLOOR);
  const slugs = (floor?.movekit ?? []).filter((s) => exercises[s]);
  const body = GROUPS.map(([id, poster, names]) =>
    card(`bodyweight_${id}`, names, "bodyweight", poster, slugs.filter((s) => groupOf(s, exercises[s].p) === id)));
  const activities = ACTIVITIES.map(([id, list, names]) => {
    const known = list.filter((s) => exercises[s]);
    return card(`activity_${id}`, names, "cardio", known[0], known);
  });
  return [...body, ...activities].filter((c) => c.movekit.length);
}
/** The id plans and the server know: every bodyweight card stands for the floor. */
export const catalogueId = (e) => (e.category === "bodyweight" ? FLOOR : e.equipment_id);

// ----- Body part filter above long lists (BodyPartFilter.swift) -----
export const BODY_PARTS = ["legs", "chest", "back", "shoulders", "arms", "core"];
export function bodyPartOf(muscles) {
  switch (muscles[0]) {
    case "Glutes": case "Quadriceps": case "Hamstrings": case "Calves": case "Adductors": case "Tibialis": return "legs";
    case "Chest": return "chest";
    case "Back": case "Trapezius": case "Lower Back": case "Neck": return "back";
    case "Shoulders": return "shoulders";
    case "Biceps": case "Triceps": case "Forearms": return "arms";
    default: return "core";
  }
}
/** [[part, count]…]; empty when a filter wouldn't help. */
export function bodyPartFilters(slugs, exercises) {
  if (slugs.length <= 10) return [];
  const parts = BODY_PARTS.map((p) => [p, slugs.filter((s) => bodyPartOf(exercises[s].p) === p).length]).filter(([, n]) => n);
  return parts.length > 1 ? parts : [];
}
