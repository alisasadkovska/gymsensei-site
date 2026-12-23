// Ask Sensei and Plan from a photo: the same Cloud Functions as the iPhone app.
import { auth } from "./firebase.js";
import { FUNCTIONS_URL } from "./config.js";

async function call(name, body, timeout = 50_000) {
  const token = await auth.currentUser.getIdToken();
  const r = await fetch(`${FUNCTIONS_URL}/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeout),
  });
  return { status: r.status, json: await r.json().catch(() => null) };
}

// ----- Ask Sensei -----
export const FREE_ASKS = 3;
/** → { answer } or { problem: "failed" | "dailyLimit" | "freeUsedUp" } */
export async function askSensei({ question, history, context, language }) {
  try {
    const { status, json } = await call("askSensei", { question, history, context, language });
    const answer = json?.answer?.trim();
    if (status === 200 && answer) return { answer };
    if (status === 429) return { problem: json?.error === "ask_limit" ? "freeUsedUp" : "dailyLimit" };
  } catch {}
  return { problem: "failed" };
}

// Chats stay in this browser: 40 newest, 60 messages each (as on iPhone).
const chatsKey = (uid) => `askSensei.chats.v1.${uid}`;
const readChats = (uid) => { try { return JSON.parse(localStorage.getItem(chatsKey(uid))) ?? {}; } catch { return {}; } };
export const loadChat = (uid, key) => readChats(uid)[key]?.messages ?? [];
export function saveChat(uid, key, messages) {
  const chats = readChats(uid);
  if (messages.length) chats[key] = { messages: messages.slice(-60), updatedAt: Date.now() }; else delete chats[key];
  const newest = Object.entries(chats).sort((a, b) => b[1].updatedAt - a[1].updatedAt).slice(0, 40);
  try { localStorage.setItem(chatsKey(uid), JSON.stringify(Object.fromEntries(newest))); } catch {}
}
export const clearChats = (uid) => { try { localStorage.removeItem(chatsKey(uid)); } catch {} };

// ----- Plan from a photo -----
export class PhotoError extends Error { constructor(kind) { super(kind); this.kind = kind; } } // quota | unusable | declined | generic
const MUSCLES = ["Back", "Biceps", "Calves", "Chest", "Core", "Forearms", "Glutes", "Hamstrings",
  "Quadriceps", "Shoulders", "Trapezius", "Triceps"];
const LANGUAGE = { de: "German", es: "Spanish", fr: "French", uk: "Ukrainian" };
// Second line of defence after the prompt: training talk only, never the body.
const BANNED = ["body fat", "bodyfat", "overweight", "obese", "skinny", "chubby", "bmi", "calorie", "diet", "slim down",
  "attractive", "unhealthy", "your weight", "lose fat", "burn fat", "körperfett", "übergewicht", "fettleibig", "dünn", "mager",
  "diät", "kalorie", "abnehmen", "fett verbrennen", "grasa corporal", "sobrepeso", "obes", "delgad", "dieta", "calorí",
  "masse grasse", "surpoids", "obès", "maigre", "régime", "жир", "зайва вага", "ожирін", "худ", "дієт", "калор"];
const clean = (s) => {
  const text = typeof s === "string" ? s.trim() : "";
  const lower = text.toLowerCase();
  return text && !BANNED.some((b) => lower.includes(b)) ? text : null;
};

export function parsePhysique(content, gymIds) {
  let json;
  try { json = JSON.parse(content.replace(/```json|```/g, "").trim()); } catch { throw new PhotoError("generic"); }
  if (json.status === "declined" || json.status === "unusable") throw new PhotoError(json.status);
  const list = (v) => (Array.isArray(v) ? v : []);
  const focus = list(json.focus).filter((m) => MUSCLES.includes(m)).slice(0, 5);
  if (!focus.length) throw new PhotoError("unusable");
  return {
    focus,
    equipment: [...new Set(list(json.priorityEquipment).filter((id) => gymIds.includes(id)))].slice(0, 4),
    analysis: clean(json.analysis),
    coaching: list(json.coaching).map(clean).filter(Boolean).slice(0, 3),
    photoTip: clean(json.photoTip),
  };
}

export async function analyzePhoto({ image, goal, days, minutes, gymIds, focus, lang }) {
  let res;
  try {
    res = await call("analyzePhysique", { image, goal, days, minutes, focus, equipment: gymIds.slice(0, 60),
                                          language: LANGUAGE[lang] ?? "English" });
  } catch { throw new PhotoError("generic"); }
  if (res.status === 429) throw new PhotoError("quota");
  if (res.status !== 200 || typeof res.json?.content !== "string") throw new PhotoError("generic");
  return parsePhysique(res.json.content, gymIds);
}
