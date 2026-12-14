import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyD2NLOTvHSHqCRoJeLv5J0NY0kricJyJS8",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "emotion-intelligence-suite.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "emotion-intelligence-suite",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "emotion-intelligence-suite.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "384459341684",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:384459341684:web:bdb395253a8299c7a7f621",
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey);

let auth = null;
let googleProvider = null;
let facebookProvider = null;

if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  facebookProvider = new FacebookAuthProvider();
} else {
  console.warn(
    "Firebase is not configured (missing VITE_FIREBASE_* env vars). Auth features are disabled until you add them to a .env file — see .env.example."
  );
}

const requireAuth = () => {
  if (!auth) {
    throw new Error("Authentication is not configured yet. Add your Firebase credentials to a .env file.");
  }
  return auth;
};

export const signInWithGoogle = () => signInWithPopup(requireAuth(), googleProvider);
export const signInWithFacebook = () => signInWithPopup(requireAuth(), facebookProvider);
export const signUpWithEmail = (email, password) => createUserWithEmailAndPassword(requireAuth(), email, password);
export const signInWithEmail = (email, password) => signInWithEmailAndPassword(requireAuth(), email, password);
export const logOut = () => signOut(requireAuth());

export const subscribeToAuthChanges = (callback) => {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};
