import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db, logout } from '../lib/firebase';
import toast from 'react-hot-toast';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // ── Keep a ref to the profile snapshot unsubscribe so we can clean it up
  // properly whenever auth state changes (solves the listener stacking bug)
  const profileUnsubRef = useRef<(() => void) | null>(null);

  // ── Safety timeout — if loading is still true after 10s, force it false
  // so the app doesn't spin forever if Firestore is unreachable
  const loadingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearLoadingTimeout = () => {
    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
      loadingTimeoutRef.current = null;
    }
  };

  const startLoadingTimeout = () => {
    clearLoadingTimeout();
    loadingTimeoutRef.current = setTimeout(() => {
      console.warn('AuthContext: loading timeout reached — forcing loading=false');
      setLoading(false);
    }, 10000);
  };

  useEffect(() => {
    if (!auth) {
      console.error('AuthContext: Firebase Auth not initialized');
      setLoading(false);
      return;
    }

    const unsubAuth = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        // ── Clean up any previous profile listener first ──
        if (profileUnsubRef.current) {
          profileUnsubRef.current();
          profileUnsubRef.current = null;
        }

        setUser(firebaseUser);

        if (!firebaseUser) {
          // Signed out — clear everything immediately
          setProfile(null);
          setLoading(false);
          clearLoadingTimeout();
          return;
        }

        if (!db) {
          // Firestore not available
          setLoading(false);
          return;
        }

        // Start timeout guard in case Firestore is slow / rules block the read
        startLoadingTimeout();

        const userDocRef = doc(db, 'users', firebaseUser.uid);

        // ── Real-time profile listener (properly stored in ref for cleanup) ──
        const unsubProfile = onSnapshot(
          userDocRef,
          async (docSnap) => {
            clearLoadingTimeout();

            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfile);
              setLoading(false);
            } else {
              // First-ever login — create the user profile document
              const newProfile: UserProfile & { createdAt: string } = {
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                displayName: firebaseUser.displayName,
                photoURL: firebaseUser.photoURL,
                createdAt: new Date().toISOString(),
              };

              try {
                await setDoc(userDocRef, newProfile);
              } catch (err: any) {
                console.error('AuthContext: Failed to create user profile:', err?.code, err?.message);
                setLoading(false);
              }
            }
          },
          (error) => {
            // Firestore rules blocked the read — stop spinner and log
            console.error('AuthContext: Profile snapshot error:', error.code, error.message);
            clearLoadingTimeout();
            setLoading(false);
          }
        );

        // Store unsubscribe in ref so the next auth state change cleans it up
        profileUnsubRef.current = unsubProfile;
      },
      (error) => {
        console.error('AuthContext: onAuthStateChanged error:', error);
        clearLoadingTimeout();
        setLoading(false);
      }
    );

    return () => {
      unsubAuth();
      if (profileUnsubRef.current) {
        profileUnsubRef.current();
        profileUnsubRef.current = null;
      }
      clearLoadingTimeout();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value: AuthContextType = {
    user,
    profile,
    loading,
    logout: async () => {
      await logout();
      toast.success('Logged out successfully');
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
