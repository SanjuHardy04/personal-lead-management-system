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
  Timestamp,
} from 'firebase/firestore';
import { auth } from '../lib/firebase';
import { useSettingsStore } from './settingsStore';

function removeUndefined<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as T;
}

interface ColdCallsState {
  calls: ColdCall[];
  targets: ColdCallTargets;
  loading: boolean;
  error: string | null;
  unsubscribeCalls: (() => void) | null;

  subscribe: () => void;
  unsubscribe: () => void;
  addCall: (call: Omit<ColdCall, 'id' | 'timestamp'>) => Promise<string>;
  updateCall: (id: string, data: Partial<ColdCall>) => Promise<void>;
  deleteCall: (id: string) => Promise<void>;
  recomputeTargets: () => void;
}

function computeTargets(): ColdCallTargets {
  const monthly = useSettingsStore.getState().owner.monthlyCallTarget || 1800;
  return {
    daily: Math.round(monthly / 30),
    weekly: Math.round(monthly / 4),
    monthly,
  };
}

export const useColdCallsStore = create<ColdCallsState>((set, get) => ({
  calls: [],
  targets: computeTargets(),
  loading: true,
  error: null,
  unsubscribeCalls: null,

  subscribe: () => {
    const { unsubscribeCalls } = get();
    if (unsubscribeCalls) return;

    const uid = auth.currentUser?.uid;
    if (!uid) {
      set({ loading: false });
      return;
    }

    set({ targets: computeTargets() });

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

    set({ unsubscribeCalls: unsubCalls, loading: false });
  },

  unsubscribe: () => {
    get().unsubscribeCalls?.();
    set({ unsubscribeCalls: null });
  },

  addCall: async (call) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');

    try {
      const docRef = await addDoc(collection(db, 'users', uid, 'coldCalls'), removeUndefined({
        ...call,
        timestamp: Timestamp.now().toDate().toISOString(),
      }));
      return docRef.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'coldCalls');
      throw err;
    }
  },

  updateCall: async (id, data) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    try {
      await updateDoc(doc(db, 'users', uid, 'coldCalls', id), removeUndefined(data));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'coldCalls');
      throw err;
    }
  },

  deleteCall: async (id) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    try {
      await deleteDoc(doc(db, 'users', uid, 'coldCalls', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'coldCalls');
      throw err;
    }
  },

  recomputeTargets: () => {
    set({ targets: computeTargets() });
  },
}));
