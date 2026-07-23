import { create } from 'zustand';
import { ColdCallLead, ColdCallLeadStatus } from '../types/coldCallLeads';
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
  getDoc,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth } from '../lib/firebase';
import { useColdCallsStore } from './coldCallsStore';

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function outcomeToStatus(outcome: string): ColdCallLeadStatus {
  if (outcome === 'connected' || outcome === 'follow_up') return 'called';
  if (outcome === 'no_answer') return 'retry';
  if (outcome === 'not_interested') return 'dead';
  return 'called';
}

interface ColdCallLeadsState {
  leads: ColdCallLead[];
  loading: boolean;
  error: string | null;
  unsubscribe: (() => void) | null;
  dailyQueue: string[];
  todayKey: string;
  todayCompleted: number;

  subscribe: () => void;
  unsubscribe_all: () => void;
  addLead: (data: { name: string; phone: string; city: string }) => Promise<string>;
  bulkImport: (rows: { name: string; phone: string; city: string }[]) => Promise<void>;
  markLead: (id: string, outcome: string, duration?: number, notes?: string) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
  restoreLead: (id: string) => Promise<void>;
  generateDailyQueue: () => void;
  getPendingLeadsCount: () => number;
  getTodayCompletedCount: () => number;
}

export const useColdCallLeadsStore = create<ColdCallLeadsState>((set, get) => ({
  leads: [],
  loading: true,
  error: null,
  unsubscribe: null,
  dailyQueue: [],
  todayKey: getTodayKey(),
  todayCompleted: 0,

  subscribe: () => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      set({ loading: false });
      return;
    }

    // Restore today's persisted queue so it survives page reloads
    const todayKey = getTodayKey();
    getDoc(doc(db, 'users', uid, 'coldCallQueue', todayKey)).then((snap) => {
      if (snap.exists()) {
        set({ dailyQueue: snap.data().leadIds, todayKey });
      }
    }).catch(() => {});

    const q = query(
      collection(db, 'users', uid, 'coldCallLeads'),
      orderBy('addedAt', 'desc')
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const leads = snapshot.docs.map((d) => ({
          ...d.data(),
          id: d.id,
        })) as ColdCallLead[];
        set({ leads, loading: false, error: null });
        get().generateDailyQueue();
      },
      (err) => {
        try { handleFirestoreError(err, OperationType.LIST, 'coldCallLeads'); } catch {}
        set({ error: err.message, loading: false });
      }
    );

    set({ unsubscribe: unsub });
  },

  unsubscribe_all: () => {
    get().unsubscribe?.();
    set({ unsubscribe: null });
  },

  addLead: async (data) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');

    const docRef = await addDoc(collection(db, 'users', uid, 'coldCallLeads'), {
      name: data.name.trim(),
      phone: data.phone.trim(),
      city: data.city.trim(),
      status: 'pending',
      callCount: 0,
      totalDuration: 0,
      lastCall: null,
      notes: '',
      addedAt: Timestamp.now().toDate().toISOString(),
    });
    return docRef.id;
  },

  bulkImport: async (rows) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');

    const colRef = collection(db, 'users', uid, 'coldCallLeads');
    const now = Timestamp.now().toDate().toISOString();
    const CHUNK_SIZE = 450;

    for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
      const batch = writeBatch(db);
      const chunk = rows.slice(i, i + CHUNK_SIZE);
      for (const row of chunk) {
        const ref = doc(colRef);
        batch.set(ref, {
          name: row.name.trim(),
          phone: row.phone.trim(),
          city: row.city.trim(),
          status: 'pending',
          callCount: 0,
          totalDuration: 0,
          lastCall: null,
          notes: '',
          addedAt: now,
        });
      }
      await batch.commit();
    }
  },

  markLead: async (id, outcome, duration, callNotes) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');

    const lead = get().leads.find((l) => l.id === id);
    if (!lead) throw new Error('Lead not found');

    const newStatus = outcomeToStatus(outcome);
    const now = Timestamp.now().toDate().toISOString();
    const newCallCount = lead.callCount + 1;
    const newTotalDuration = lead.totalDuration + (duration || 0);
    const newNotes = callNotes
      ? `${lead.notes ? lead.notes + '\n' : ''}[${new Date().toLocaleDateString()}] ${outcome}: ${callNotes}`.trim()
      : lead.notes;

    await updateDoc(doc(db, 'users', uid, 'coldCallLeads', id), {
      status: newStatus,
      callCount: newCallCount,
      totalDuration: newTotalDuration,
      lastCall: now,
      notes: newNotes,
    });

    if (newStatus === 'called' || newStatus === 'dead') {
      set({ todayCompleted: get().todayCompleted + 1 });
    }
  },

  deleteLead: async (id) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    await updateDoc(doc(db, 'users', uid, 'coldCallLeads', id), {
      archived: true,
      archivedAt: Timestamp.now().toDate().toISOString(),
    });
  },

  restoreLead: async (id) => {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Not authenticated');
    await updateDoc(doc(db, 'users', uid, 'coldCallLeads', id), {
      archived: false,
      archivedAt: null,
    });
  },

  generateDailyQueue: () => {
    const now = getTodayKey();
    const leads = get().leads;
    const prevKey = get().todayKey;
    const prevQueue = get().dailyQueue;

    // Recover todayCompleted after page refresh by scanning leads by lastCall date
    if (now === prevKey && get().todayCompleted === 0) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const recovered = leads.filter((l) => {
        if (l.status !== 'called' && l.status !== 'dead') return false;
        if (!l.lastCall) return false;
        return new Date(l.lastCall) >= todayStart;
      }).length;
      if (recovered > 0) set({ todayCompleted: recovered });
    }

    const dailyTarget = useColdCallsStore.getState().targets.daily || 25;

    let queue: string[] = [];

    if (prevQueue.length === 0 || now !== prevKey) {
      // New day: reset completed counter, carryover + fresh + retry
      set({ todayCompleted: 0 });

      const carryover = prevQueue.length > 0 && now !== prevKey
        ? leads
            .filter((l) => prevQueue.includes(l.id) && (l.status === 'pending' || l.status === 'retry'))
            .sort((a, b) => a.addedAt.localeCompare(b.addedAt) || a.id.localeCompare(b.id))
            .map((l) => l.id)
        : [];

      const inQueue = new Set(carryover);

      const fresh = leads
        .filter((l) => l.status === 'pending' && !inQueue.has(l.id))
        .sort((a, b) => a.addedAt.localeCompare(b.addedAt) || a.id.localeCompare(b.id))
        .slice(0, dailyTarget)
        .map((l) => l.id);

      const retry = leads
        .filter((l) => l.status === 'retry' && !inQueue.has(l.id))
        .sort((a, b) => (a.lastCall || '').localeCompare(b.lastCall || ''))
        .map((l) => l.id);

      queue = [...carryover, ...fresh, ...retry];
    } else {
      // Same day: purge deleted + archived leads, auto-fill on removal or when all completed
      const existingIds = prevQueue.filter((id) => {
        const lead = leads.find((l) => l.id === id);
        return lead && !lead.archived;
      });
      const hadDeletions = existingIds.length < prevQueue.length;

      const active = existingIds.filter((id) => {
        const lead = leads.find((l) => l.id === id);
        return lead && (lead.status === 'pending' || lead.status === 'retry');
      });
      const allCompleted = active.length === 0 && existingIds.length > 0;

      if (hadDeletions || allCompleted) {
        const slots = Math.max(0, dailyTarget - active.length);
        const fill = leads
          .filter((l) => l.status === 'pending' && !existingIds.includes(l.id) && !l.archived)
          .sort((a, b) => a.addedAt.localeCompare(b.addedAt) || a.id.localeCompare(b.id))
          .slice(0, slots)
          .map((l) => l.id);
        queue = [...active, ...fill];
      } else {
        queue = existingIds;
      }
    }

    set({ dailyQueue: queue, todayKey: now });

    // Persist queue to Firestore so it survives page reloads
    const uid = auth.currentUser?.uid;
    if (uid) {
      setDoc(doc(db, 'users', uid, 'coldCallQueue', now), {
        leadIds: queue,
        generatedAt: Timestamp.now().toDate().toISOString(),
      }).catch(() => {});
    }
  },

  getPendingLeadsCount: () => {
    const queue = get().dailyQueue;
    const leads = get().leads;
    return queue.filter((id) => {
      const lead = leads.find((l) => l.id === id);
      return lead && !lead.archived && (lead.status === 'pending' || lead.status === 'retry');
    }).length;
  },

  getTodayCompletedCount: () => {
    return get().todayCompleted;
  },
}));
