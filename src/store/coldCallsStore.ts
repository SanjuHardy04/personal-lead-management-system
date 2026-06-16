import { create } from 'zustand';
import { ColdCall, ColdCallTargets } from '../types/coldCalls';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { auth } from '../lib/firebase';

interface ColdCallsState {
  calls: ColdCall[];
  targets: ColdCallTargets;
  loading: boolean;
  error: string | null;
  unsubscribeCalls: (() => void) | null;
  unsubscribeTargets: (() => void) | null;

  subscribe: () => void;
  unsubscribe: () => void;
  addCall: (call: Omit<ColdCall, 'id' | 'timestamp'>) => Promise<string>;
  updateCall: (id: string, data: Partial<ColdCall>) => Promise<void>;
  deleteCall: (id: string) => Promise<void>;
  updateTargets: (targets: ColdCallTargets) => Promise<void>;
}

export const useColdCallsStore = create<ColdCallsState>((set, get) => ({
  calls: [],
  targets: { daily: 60, weekly: 375, monthly: 1500 },
  loading: true,
  error: null,
  unsubscribeCalls: null,
  unsubscribeTargets: null,

  subscribe: () => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      set({ loading: false });
      return;
    }

    const callsQuery = query(
      collection(db, 'users', uid, 'coldCalls'),
      orderBy('timestamp', 'desc')
    );

    const unsubCalls = onSnapshot(
      callsQuery,
      (snapshot) => {
        const calls = snapshot.docs.map((d) => ({
          ...d.data(),
          id: d.id,
        })) as ColdCall[];
        set({ calls, loading: false, error: null });
      },
      (err) => {
        try { handleFirestoreError(err, OperationType.LIST, 'coldCalls'); } catch {}
        set({ error: err.message, loading: false });
      }
    );

    const targetDoc = doc(db, 'users', uid, 'coldCallTargets', 'current');
    const unsubTargets = onSnapshot(
      targetDoc,
      (snapshot) => {
        if (snapshot.exists()) {
          set({ targets: snapshot.data() as ColdCallTargets });
        }
      },
      (err) => {
        try { handleFirestoreError(err, OperationType.GET, 'coldCallTargets'); } catch {}
        set({ loading: false });
      }
    );

    set({ unsubscribeCalls: unsubCalls, unsubscribeTargets: unsubTargets });
  },

  unsubscribe: () => {
    get().unsubscribeCalls?.();
    get().unsubscribeTargets?.();
    set({ unsubscribeCalls: null, unsubscribeTargets: null });
  },

  addCall: async (call) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');

    try {
      const docRef = await addDoc(collection(db, 'users', uid, 'coldCalls'), {
        ...call,
        timestamp: Timestamp.now().toDate().toISOString(),
      });
      return docRef.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'coldCalls');
      throw err;
    }
  },

  updateCall: async (id, data) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    await updateDoc(doc(db, 'users', uid, 'coldCalls', id), data);
  },

  deleteCall: async (id) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    await deleteDoc(doc(db, 'users', uid, 'coldCalls', id));
  },

  updateTargets: async (targets) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    await setDoc(doc(db, 'users', uid, 'coldCallTargets', 'current'), targets, { merge: true });
  },
}));
