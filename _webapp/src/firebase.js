import { initializeApp } from "firebase/app";
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail,
  signOut as fbSignOut, deleteUser, browserLocalPersistence, setPersistence,
} from "firebase/auth";
import { getFirestore, doc, onSnapshot, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { firebaseConfig, isConfigured } from "./config.js";

export const app = isConfigured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
if (auth) setPersistence(auth, browserLocalPersistence).catch(() => {});

/** Current Firebase user (null = signed out, undefined = still loading). */
export function useUser() {
  const [user, setUser] = useState(auth ? auth.currentUser ?? undefined : null);
  useEffect(() => (auth ? onAuthStateChanged(auth, (u) => setUser(u)) : undefined), []);
  return user;
}

/** users/{uid} document, live. */
export function useUserDoc(user) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!db || !user) { setData(null); return; }
    return onSnapshot(doc(db, "users", user.uid), (s) => setData(s.data() ?? {}), () => setData({}));
  }, [user?.uid]);
  return data;
}

export async function signInGoogle() {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    // Popups are blocked in some in-app browsers: fall back to a redirect.
    if (e?.code === "auth/popup-blocked" || e?.code === "auth/operation-not-supported-in-this-environment") {
      await signInWithRedirect(auth, provider);
    } else throw e;
  }
}
export const signInEmail = (email, password) => signInWithEmailAndPassword(auth, email, password);
export const createEmail = (email, password) => createUserWithEmailAndPassword(auth, email, password);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);
export const signOut = () => fbSignOut(auth);
/** Deletes the account; onUserDeleted (Cloud Function) erases its data. */
export const deleteAccount = () => deleteUser(auth.currentUser);

/** Favourites: users/{uid}.favorites, most recent first (same field as iOS). */
export async function writeFavorites(uid, ids) {
  await setDoc(doc(db, "users", uid), { favorites: ids }, { merge: true });
}

export async function writeBodyWeight(uid, kg) {
  await setDoc(doc(db, "users", uid), { weightKg: kg }, { merge: true });
}
export async function writeUnits(uid, units) {
  await setDoc(doc(db, "users", uid), { units }, { merge: true });
}

/** Today's key, UTC, matching the server's quota day. */
export const utcDay = () => new Date().toISOString().slice(0, 10);
