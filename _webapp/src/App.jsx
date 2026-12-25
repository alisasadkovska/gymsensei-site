import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { I18n, effectiveLang, loadStrings, makeT, storedLang } from "./i18n.js";
import { loadEquipment, loadExercises } from "./content.js";
import { libraryCards } from "./cards.js";
import { useUser, useUserDoc, writeFavorites, utcDay } from "./firebase.js";
import { useWorkoutStore } from "./workouts.js";
import { useTraining } from "./training.js";
import { FREE_LIMIT, PAYMENTS_ENABLED } from "./config.js";
import { Icon, Sheet, SenseiBackground, Spinner } from "./ui.jsx";
import ScanScreen from "./screens/Scan.jsx";
import LibraryScreen from "./screens/Library.jsx";
import MachineScreen from "./screens/Machine.jsx";
import ExerciseScreen from "./screens/Exercise.jsx";
import PlansScreen from "./screens/Plans.jsx";
import SessionScreen, { PastWorkoutScreen } from "./screens/Session.jsx";
import { PlanBuilderScreen, PlanDetailScreen } from "./screens/PlanScreens.jsx";
import PhotoPlanScreen from "./screens/PhotoPlan.jsx";
import { GymDetailScreen } from "./screens/Gyms.jsx";
import GuidedScreen from "./screens/Guided.jsx";
import WorkoutDetailScreen from "./screens/WorkoutDetail.jsx";
import AccountScreen from "./screens/Account.jsx";
import SignInSheet from "./screens/SignIn.jsx";
import Paywall from "./screens/Paywall.jsx";
import LimitSheet from "./screens/LimitSheet.jsx";

const Ctx = createContext(null);
export const AppContext = Ctx;
export const useApp = () => useContext(Ctx);

const TABS = [
  { id: "scan", icon: "scan", key: "tab.scan" },
  { id: "library", icon: "grid", key: "tab.library" },
  { id: "plans", icon: "plans", key: "tab.plans" },
  { id: "account", icon: "person", key: "tab.account" },
];

/** #/library/m/<id>/e/<slug> → { tab, machine, exercise } */
function parseHash() {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  const tab = TABS.some((t) => t.id === parts[0]) ? parts[0] : "scan";
  const m = parts[1] === "m" ? parts[2] : null;
  const e = m && parts[3] === "e" ? parts[4] : null;
  // Plans: session, past, w/<id>, new, photo, p/<plan>, go/<plan>/<day>, gym/<id>
  const sub = tab === "plans" && !m ? parts.slice(1) : [];
  return { tab, machine: m, exercise: e, sub };
}
export function go(path) { location.hash = path; }
export function back(fallback) {
  if (history.state?.inApp || history.length > 1) history.back(); else location.hash = fallback;
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  const [choice, setChoice] = useState(storedLang);
  const lang = effectiveLang(choice);
  const [strings, setStrings] = useState(null);
  const [equipment, setEquipment] = useState(null);
  const [exercises, setExercises] = useState(null);
  const [signIn, setSignIn] = useState(null); // { onDone } while the sheet is open
  const user = useUser();
  const userDoc = useUserDoc(user);
  // Scan state lives here so it survives opening a machine from the results.
  const [scan, setScan] = useState(null);

  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    setStrings(null);
    loadStrings(lang).then(setStrings);
    loadExercises(lang).then(setExercises);
  }, [lang]);
  useEffect(() => { loadEquipment().then(setEquipment); }, []);

  const setLanguage = useCallback((c) => {
    try { localStorage.setItem("lang", c); } catch {}
    setChoice(c);
  }, []);
  const t = useMemo(() => makeT(strings), [strings]);

  // Favourites: optimistic local copy, written to users/{uid}.favorites.
  const [favs, setFavs] = useState([]);
  useEffect(() => { setFavs(Array.isArray(userDoc?.favorites) ? userDoc.favorites : []); }, [userDoc?.favorites]);
  const requireSignIn = useCallback((onDone, title) => setSignIn({ onDone, title }), []);
  const toggleFavorite = useCallback((id) => {
    if (!user) { requireSignIn(); return; }
    setFavs((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur];
      writeFavorites(user.uid, next).catch(() => {});
      return next;
    });
  }, [user, requireSignIn]);

  const cards = useMemo(() => (equipment && exercises ? libraryCards(equipment, exercises) : []), [equipment, exercises]);
  const byId = useMemo(() => Object.fromEntries([...(equipment ?? []), ...cards].map((e) => [e.equipment_id, e])), [equipment, cards]);
  const isPro = userDoc?.webPro === true
    && (!userDoc.webProExpiresAt || userDoc.webProExpiresAt.toDate() > new Date());
  const [paywall, setPaywall] = useState(null); // { reason } while open
  const openPaywall = useCallback((reason = "default") => setPaywall({ reason }), []);
  const usedToday = userDoc?.scanDate === utcDay() ? userDoc?.scanCount ?? 0 : 0;
  const scansLeft = isPro ? Infinity : Math.max(0, FREE_LIMIT - usedToday);

  const unit = userDoc?.units === "lb" ? "lb" : "kg";
  const bodyWeightKg = typeof userDoc?.weightKg === "number" ? userDoc.weightKg : null;
  const workouts = useWorkoutStore(user, bodyWeightKg);
  // Free launch: no gym or plan limits until PRO can be bought here.
  const training = useTraining(user, isPro || !PAYMENTS_ENABLED);

  const ctx = { t, lang, unit, bodyWeightKg, workouts, training, user, userDoc, equipment, cards, byId, exercises, favs, toggleFavorite,
                requireSignIn, isPro, openPaywall, scansLeft, scan, setScan, route, setLanguage, choice };

  const ready = strings && equipment && exercises;
  let screen;
  if (!ready) screen = <Spinner />;
  else if (route.machine && route.exercise) screen = <ExerciseScreen key={route.exercise} />;
  else if (route.machine) screen = <MachineScreen key={route.machine} />;
  else if (route.tab === "scan") screen = <ScanScreen />;
  else if (route.tab === "library") screen = <LibraryScreen />;
  else if (route.tab === "plans" && route.sub[0] === "session") screen = <SessionScreen />;
  else if (route.tab === "plans" && route.sub[0] === "past") screen = <PastWorkoutScreen />;
  else if (route.tab === "plans" && ["new", "photo", "p", "go", "gym"].includes(route.sub[0])) {
    const [kind, id, day] = route.sub;
    if (user === undefined) screen = <Spinner />;
    else if (!user) screen = <PlansScreen />;
    else if (kind === "new" && training.canCreatePlan) screen = <PlanBuilderScreen />;
    else if (kind === "photo" && training.canCreatePlan) screen = <PhotoPlanScreen />;
    else if (kind === "p") screen = <PlanDetailScreen key={id} id={id} />;
    else if (kind === "go") screen = <GuidedScreen key={id + day} planId={id} dayId={day} />;
    else if (kind === "gym") screen = <GymDetailScreen key={id} id={id} />;
    else screen = <PlansScreen />;
  }
  else if (route.tab === "plans" && route.sub[0] === "w") screen = <WorkoutDetailScreen id={route.sub[1]} />;
  else if (route.tab === "plans") screen = <PlansScreen />;
  else screen = <AccountScreen />;
  const onCamera = ready && route.tab === "scan" && !route.machine;

  return (
    <I18n.Provider value={{ t, lang, choice, setChoice: setLanguage }}>
      <Ctx.Provider value={ctx}>
        {!onCamera && <SenseiBackground />}
        <div className="shell">{screen}</div>
        <div className={`tabbar ${onCamera ? "on-camera" : ""}`}>
          <nav>
            {TABS.map((tab) => (
              <a key={tab.id} href={`#/${tab.id}`} className={`tab ${route.tab === tab.id ? "active" : ""}`}
                 aria-current={route.tab === tab.id ? "page" : undefined}>
                <Icon name={tab.icon} size={24} />
                <span>{t(tab.key)}</span>
              </a>
            ))}
          </nav>
        </div>
        {workouts.autoStopped && (
          <Sheet onClose={() => workouts.setAutoStopped(null)}>
            <div className="dialog">
              <h2>{t("workout.autoStop.alert.title")}</h2>
              <p>{t(workouts.autoStopped.saved ? "workout.autoStop.alert.saved" : "workout.autoStop.alert.empty", workouts.autoStopped.minutes)}</p>
              <button className="btn btn-secondary" onClick={() => workouts.setAutoStopped(null)}>{t("common.ok")}</button>
            </div>
          </Sheet>
        )}
        {paywall && (PAYMENTS_ENABLED
          ? <Paywall reason={paywall.reason} onClose={() => setPaywall(null)} />
          : <LimitSheet onClose={() => setPaywall(null)} />)}
        {signIn && <SignInSheet title={signIn.title} onClose={() => setSignIn(null)}
                                onDone={() => { const f = signIn.onDone; setSignIn(null); f?.(); }} />}
      </Ctx.Provider>
    </I18n.Provider>
  );
}
