import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  getRedirectResult,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  browserLocalPersistence,
  setPersistence,
  signOut,
} from "firebase/auth";
import { doc, getFirestore, onSnapshot, setDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

export const isFirebaseConfigured = Object.values(firebaseConfig).every(
  (value) => Boolean(value.trim()) && !/your_|placeholder|replace.?me|<[^>]+>/i.test(value),
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = isFirebaseConfigured ? getAuth(app) : null;
export const db = isFirebaseConfigured ? getFirestore(app) : null;
export const googleProvider = isFirebaseConfigured ? new GoogleAuthProvider() : null;

if (auth) {
  setPersistence(auth, browserLocalPersistence).catch(() => {
    console.error("Firebase Auth persistence could not be enabled.");
  });
}

if (googleProvider) {
  googleProvider.setCustomParameters({ prompt: "select_account" });
  googleProvider.addScope("https://www.googleapis.com/auth/calendar.events");
}

export async function signUpWithEmail(email, password) {
  if (!auth) {
    throw new Error("Firebase is not configured yet. Add your Firebase settings to the .env file.");
  }

  return createUserWithEmailAndPassword(auth, email, password);
}

export async function signInWithEmail(email, password) {
  if (!auth) {
    throw new Error("Firebase is not configured yet. Add your Firebase settings to the .env file.");
  }

  return signInWithEmailAndPassword(auth, email, password);
}

export async function signInWithGoogle() {
  if (!auth || !googleProvider) {
    throw new Error("Firebase is not configured yet. Add your Firebase settings to the .env file.");
  }

  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (error) {
    const mobileRedirectErrors = [
      "auth/popup-blocked",
      "auth/popup-closed-by-user",
      "auth/cancelled-popup-request",
      "auth/operation-not-supported-in-this-environment",
    ];

    if (!mobileRedirectErrors.includes(error?.code)) throw error;
    await signInWithRedirect(auth, googleProvider);
    return null;
  }
}

export async function completeGoogleRedirect() {
  if (!auth) return null;
  return getRedirectResult(auth);
}

export function getGoogleAccessToken(result) {
  return result ? GoogleAuthProvider.credentialFromResult(result)?.accessToken || "" : "";
}

export async function signUserOut() {
  if (!auth) {
    return;
  }

  return signOut(auth);
}

export function subscribeToUserData(uid, onData, onError) {
  if (!db || !uid) {
    throw new Error("Firebase is not configured or the user is not signed in.");
  }

  const ref = doc(db, "moneySplitUsers", uid);
  return onSnapshot(
    ref,
    (snapshot) => onData(snapshot.exists() ? snapshot.data() : null),
    onError,
  );
}

export async function saveUserData(uid, payload) {
  if (!db || !uid) {
    throw new Error("Firebase is not configured or the user is not signed in.");
  }

  const ref = doc(db, "moneySplitUsers", uid);
  await setDoc(ref, payload, { merge: true });
}

export function subscribeToAppConfig(onData, onError) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const ref = doc(db, "appConfig", "current");
  return onSnapshot(ref, (snapshot) => onData(snapshot.exists() ? snapshot.data() : null), onError);
}

export { onAuthStateChanged };
