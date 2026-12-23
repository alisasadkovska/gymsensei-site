import { createContext, useContext } from "react";

export const LANGS = [
  { code: "en", native: "English" },
  { code: "de", native: "Deutsch" },
  { code: "es", native: "Español" },
  { code: "fr", native: "Français" },
  { code: "uk", native: "Українська" },
];
const CODES = LANGS.map((l) => l.code);

export function systemLang() {
  for (const l of navigator.languages || [navigator.language || "en"]) {
    const c = l.slice(0, 2).toLowerCase();
    if (CODES.includes(c)) return c;
  }
  return "en";
}
export function storedLang() {
  // Links from the site carry ?lang=es, so a visitor stays in the page's language.
  const linked = new URLSearchParams(location.search).get("lang");
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch {}
  return saved || (CODES.includes(linked) ? linked : "system");
}
export function effectiveLang(choice) {
  return choice === "system" || !CODES.includes(choice) ? systemLang() : choice;
}

const base = import.meta.env.BASE_URL;
export async function loadStrings(lang) {
  const r = await fetch(`${base}data/strings.${lang}.json?v=${__BUILD__}`);
  return r.json();
}

/** t(key, ...args): {0}, {1} replaced in order. Falls back to the key. */
export function makeT(strings) {
  return (key, ...args) => {
    const s = strings?.[key] ?? key;
    return args.length ? s.replace(/\{(\d+)\}/g, (_, i) => String(args[+i] ?? "")) : s;
  };
}

export const I18n = createContext({ t: (k) => k, lang: "en", choice: "system", setChoice: () => {} });
export const useI18n = () => useContext(I18n);
