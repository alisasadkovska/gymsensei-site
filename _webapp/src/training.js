// Gyms and plans: users/{uid}/gyms and users/{uid}/plans, same fields as iOS.
import { useCallback, useEffect, useMemo, useState } from "react";
import { collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, setDoc, Timestamp } from "firebase/firestore";
import { db } from "./firebase.js";
import { uuid } from "./workouts.js";
import { SPLITS } from "./planner.js";
import { timed } from "./timing.js";

export const FREE_GYMS = 1, FREE_PLANS = 1, FREE_MAX_DAYS = 3;
const ms = (v) => (v instanceof Timestamp ? v.toMillis() : v ? +new Date(v) : Date.now());
const DEFAULT_NAMES = new Set(["", "My gym", "Mein Gym", "Mi gimnasio", "Ma salle", "Мій зал"]);
export const gymName = (gym, t) => (!gym || DEFAULT_NAMES.has(gym.name) ? t("gym.untitled") : gym.name);

const gymFrom = (id, d) => ({ id, name: d.name ?? "", equipmentIds: d.equipmentIds ?? [], createdAt: ms(d.createdAt) });
const gymData = (g) => ({ name: g.name, equipmentIds: g.equipmentIds, createdAt: new Date(g.createdAt) });
const planFrom = (id, d) => ({
  id, name: d.name ?? "", goal: d.goal ?? "hypertrophy", daysPerWeek: d.daysPerWeek ?? 3, sessionMinutes: d.sessionMinutes ?? 60,
  split: d.split ?? "full_body", createdAt: ms(d.createdAt),
  days: (d.days ?? []).map((x) => ({ id: x.id ?? uuid(), titleKey: x.titleKey ?? "plan.day.full_body",
    exercises: (x.exercises ?? []).filter((e) => e.slug).map((e) => timed({ id: e.id ?? uuid(), slug: e.slug,
      equipmentId: e.equipmentId ?? null, sets: e.sets ?? 3, reps: e.reps ?? 10,
      ...(e.seconds != null ? { seconds: e.seconds } : {}) })) })),
});
const planData = ({ id, createdAt, ...p }) => ({ ...p, createdAt: new Date(createdAt) });

/** `unlocked`: PRO, or the free launch while web payments are off. */
export function useTraining(user, unlocked) {
  const uid = user?.uid;
  const activeKey = `gyms.active.v1.${uid}`;
  const [gyms, setGyms] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    setGyms([]); setPlans([]); setLoaded(false);
    if (!uid) return;
    try { setActiveId(localStorage.getItem(activeKey)); } catch {}
    if (!db) { setLoaded(true); return; }
    const offGyms = onSnapshot(collection(db, "users", uid, "gyms"),
      (s) => setGyms(s.docs.map((d) => gymFrom(d.id, d.data())).sort((a, b) => b.createdAt - a.createdAt)), () => {});
    const offPlans = onSnapshot(query(collection(db, "users", uid, "plans"), orderBy("createdAt", "desc"), limit(30)),
      (s) => { setPlans(s.docs.map((d) => planFrom(d.id, d.data()))); setLoaded(true); }, () => setLoaded(true));
    return () => { offGyms(); offPlans(); };
  }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeGym = gyms.find((g) => g.id === activeId) ?? gyms[0] ?? null;
  const makeActive = useCallback((id) => { setActiveId(id); try { localStorage.setItem(activeKey, id); } catch {} }, [activeKey]);

  // Shown at once; Firestore's snapshot confirms it (and queues it when offline).
  const writeGym = useCallback((gym) => {
    setGyms((l) => (l.some((g) => g.id === gym.id) ? l.map((g) => (g.id === gym.id ? gym : g)) : [gym, ...l]));
    if (db && uid) setDoc(doc(db, "users", uid, "gyms", gym.id), gymData(gym), { merge: true }).catch(() => {});
  }, [uid]);

  return useMemo(() => {
    const createGym = (name, equipmentIds = []) => {
      const gym = { id: uuid(), name: name.trim(), equipmentIds, createdAt: Date.now() };
      writeGym(gym); makeActive(gym.id);
      return gym;
    };
    return {
      gyms, plans, loaded, activeGym, makeActive, createGym,
      canCreateGym: unlocked || gyms.length < FREE_GYMS,
      canCreatePlan: unlocked || plans.length < FREE_PLANS,
      maxDays: unlocked ? 7 : FREE_MAX_DAYS,
      splits: unlocked ? SPLITS : ["full_body"],
      isLocked: (gym) => !unlocked && gym.id !== activeGym?.id,
      renameGym: (gym, name) => writeGym({ ...gym, name: name.trim() }),
      deleteGym: (gym) => {
        setGyms((l) => l.filter((g) => g.id !== gym.id));
        if (db && uid) deleteDoc(doc(db, "users", uid, "gyms", gym.id)).catch(() => {});
      },
      /** Adds to `gym` or the active one; makes "My gym" when there is none. */
      addEquipment: (ids, gym = activeGym) => {
        if (!gym) return createGym("", ids);
        const fresh = ids.filter((id) => !gym.equipmentIds.includes(id));
        if (fresh.length) writeGym({ ...gym, equipmentIds: [...fresh, ...gym.equipmentIds] });
        return gym;
      },
      removeEquipment: (id, gym) => writeGym({ ...gym, equipmentIds: gym.equipmentIds.filter((x) => x !== id) }),
      savePlan: (plan) => {
        setPlans((l) => (l.some((p) => p.id === plan.id) ? l.map((p) => (p.id === plan.id ? plan : p)) : [plan, ...l]));
        if (db && uid) setDoc(doc(db, "users", uid, "plans", plan.id), planData(plan)).catch(() => {});
      },
      deletePlan: (plan) => {
        setPlans((l) => l.filter((p) => p.id !== plan.id));
        if (db && uid) deleteDoc(doc(db, "users", uid, "plans", plan.id)).catch(() => {});
      },
    };
  }, [gyms, plans, loaded, activeGym, makeActive, writeGym, unlocked, uid]);
}
