// Paddle.js v2: localized prices, overlay checkout, customer portal link.
import { FUNCTIONS_URL, PADDLE, paddleConfigured } from "./config.js";
import { auth } from "./firebase.js";

export const PLANS = ["yearly", "monthly", "weekly", "lifetime"]; // paywall order
let ready = null;
const listeners = new Set();
export const onPaddleEvent = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export function loadPaddle() {
  if (!paddleConfigured) return Promise.reject(new Error("paddle_not_configured"));
  if (ready) return ready;
  ready = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
    s.async = true;
    s.onload = () => {
      const P = window.Paddle;
      if (PADDLE.env === "sandbox") P.Environment.set("sandbox");
      P.Initialize({ token: PADDLE.token, eventCallback: (e) => listeners.forEach((fn) => fn(e)) });
      resolve(P);
    };
    s.onerror = () => { ready = null; reject(new Error("paddle_load_failed")); };
    document.head.appendChild(s);
  });
  return ready;
}

/** { yearly: "€29.99", ... } in the visitor's currency, tax as Paddle shows it. */
export async function localizedPrices() {
  const P = await loadPaddle();
  const items = PLANS.map((p) => ({ priceId: PADDLE.prices[p], quantity: 1 }));
  const result = await P.PricePreview({ items });
  const byId = Object.fromEntries(result.data.details.lineItems.map((li) => [li.price.id, li.formattedTotals.total]));
  return Object.fromEntries(PLANS.map((p) => [p, byId[PADDLE.prices[p]] ?? PADDLE.fallback[p]]));
}

export async function openCheckout({ plan, user, lang, dark }) {
  const P = await loadPaddle();
  P.Checkout.open({
    items: [{ priceId: PADDLE.prices[plan], quantity: 1 }],
    customer: user.email ? { email: user.email } : undefined,
    customData: { uid: user.uid, plan },
    settings: { displayMode: "overlay", theme: dark ? "dark" : "light", locale: lang, allowLogout: !user.email, showAddDiscounts: true },
  });
}

/** Paddle customer portal (cancel, change card, invoices). */
export async function portalURL() {
  const token = await auth.currentUser.getIdToken();
  const r = await fetch(`${FUNCTIONS_URL}/paddlePortal`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error("portal_failed");
  return (await r.json()).url;
}
