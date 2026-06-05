import { initializeApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  onSnapshot,
  getDocFromServer,
  FirestoreError,
  Firestore,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'crm-personal-clients-manage',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:156604231076:web:4ef48c0144b181c7c46531',
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDVQ9AXj86QcdUUGUaMkOCHk7Xy469yUbk',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'crm-personal-clients-manage.firebaseapp.com',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || 'https://crm-personal-clients-manage-default-rtdb.europe-west1.firebasedatabase.app',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'crm-personal-clients-manage.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '156604231076',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-LY0KRHFNWT',
};

let app: FirebaseApp;
let firestore: Firestore | undefined;
let auth: Auth | undefined;
let storage: any;
let googleProvider: GoogleAuthProvider | undefined;

try {
  app = initializeApp(firebaseConfig);
  firestore = getFirestore(app);
  auth = getAuth(app);
  storage = getStorage(app);
  if (auth) {
    auth.languageCode = 'en';
    googleProvider = new GoogleAuthProvider();
    googleProvider.addScope('email');
    googleProvider.addScope('profile');
    googleProvider.setCustomParameters({ prompt: 'select_account' });
  }
} catch (error) {
  console.error('Firebase initialization error:', error);
}

export const db = firestore;
export { auth, googleProvider, storage };

// ── Auth Helpers ─────────────────────────────────────────────────────────────

/** Try popup sign-in. Callers should catch and use signInWithGoogleRedirect on auth/popup-blocked. */
export const signInWithGoogle = () => {
  if (!auth || !googleProvider) throw new Error('Firebase Auth not initialized');
  return signInWithPopup(auth, googleProvider);
};

/** Redirect-based sign-in (fallback for popup-blocked scenarios). */
export const signInWithGoogleRedirect = () => {
  if (!auth || !googleProvider) throw new Error('Firebase Auth not initialized');
  return signInWithRedirect(auth, googleProvider);
};

/** Call on page load to complete any pending redirect sign-in flow. */
export const getGoogleRedirectResult = () => {
  if (!auth) return Promise.resolve(null);
  return getRedirectResult(auth);
};

export const logout = () => {
  if (!auth) return Promise.resolve();
  return signOut(auth);
};

// ── Error Handling Spec for Firestore Operations ──────────────────────────────

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw error;
}
