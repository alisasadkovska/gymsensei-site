import { auth } from "./firebase.js";
import { FUNCTIONS_URL } from "./config.js";

export class ScanError extends Error {
  constructor(kind, quota) { super(kind); this.kind = kind; this.quota = quota; }
}

/** Resize (1280 px on the long side by default), JPEG, base64 without the data: prefix. */
export async function toPayload(blob, size = 1280, quality = 0.8) {
  const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" }).catch(() => null);
  const src = bitmap ?? await new Promise((res, rej) => {
    const img = new Image(); img.onload = () => res(img); img.onerror = rej;
    img.src = URL.createObjectURL(blob);
  });
  const w = src.width, h = src.height, scale = Math.min(1, size / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
  canvas.getContext("2d").drawImage(src, 0, 0, canvas.width, canvas.height);
  const dataURL = canvas.toDataURL("image/jpeg", quality);
  return dataURL.slice(dataURL.indexOf(",") + 1);
}

/**
 * Sends the photo to recognizeEquipment. The server counts a scan only when it
 * finds equipment, and gives back the stored answer, free, when the same photo
 * comes again (a retry after a dropped connection).
 */
export async function recognize(base64, signal) {
  const token = await auth.currentUser.getIdToken();
  let r;
  try {
    r = await fetch(`${FUNCTIONS_URL}/recognizeEquipment`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ image: base64 }),
      signal: signal ?? AbortSignal.timeout(55_000),
    });
  } catch (e) {
    if (e?.name === "AbortError" && signal?.aborted) throw e;
    throw new ScanError("connection");
  }
  const json = await r.json().catch(() => null);
  if (r.status === 429) throw new ScanError("quota", json?.quota);
  if (r.status !== 200 || typeof json?.content !== "string") throw new ScanError("generic", json?.quota);
  let parsed;
  try { parsed = JSON.parse(json.content); } catch { throw new ScanError("generic", json.quota); }
  return { matches: parsed.matches ?? [], lookalikes: parsed.lookalikes ?? [], quota: json.quota };
}
