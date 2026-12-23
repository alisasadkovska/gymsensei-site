// Voice cues for guided workouts, with the browser's own voices.
const KEY = "voiceStyle";
export const voiceOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };
export const setVoice = (on) => { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {} if (!on) stopSpeech(); };
export const stopSpeech = () => window.speechSynthesis?.cancel();
export function say(text, lang, interrupt = true) {
  const synth = window.speechSynthesis;
  if (!synth || !text || !voiceOn()) return;
  if (interrupt) synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
  if (voice) u.voice = voice;
  synth.speak(u);
}
