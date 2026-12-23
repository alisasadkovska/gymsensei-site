// "Add to Home Screen": Chrome's install prompt where it exists, otherwise
// the manual steps for the visitor's browser.
import { useSyncExternalStore } from "react";

let promptEvent = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

// Fires once, early: this module is imported by main.jsx so it isn't missed.
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); promptEvent = e; notify(); });
window.addEventListener("appinstalled", () => { promptEvent = null; installed = true; notify(); });

let installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);
// TikTok, Instagram, Facebook, Threads… can't add to the Home Screen.
const isInApp = /Instagram|FBAN|FBAV|Barcelona|musical_ly|BytedanceWebview|TikTok|Snapchat|Line\//i.test(ua);

/** null = nothing to offer; "prompt" | "ios" | "android" | "inapp" */
function mode() {
  if (installed) return null;
  if (promptEvent) return "prompt";
  if (isInApp && (isIOS || isAndroid)) return "inapp";
  return isIOS ? "ios" : isAndroid ? "android" : null;
}
export const useInstallMode = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, mode);

export async function promptInstall() {
  const e = promptEvent;
  if (!e) return;
  promptEvent = null; // a prompt can be shown only once
  await e.prompt();
  await e.userChoice.catch(() => {});
  notify();
}
