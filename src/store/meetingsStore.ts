import { create } from 'zustand';
import { Meeting } from '../types';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  where,
} from 'firebase/firestore';
import { format } from 'date-fns';

interface MeetingsState {
  meetings: Meeting[];
  loading: boolean;
  
  syncMeetings: () => () => void;
  addMeeting: (meeting: Omit<Meeting, 'id'>) => Promise<void>;
  updateMeeting: (id: string, changes: Partial<Meeting>) => Promise<void>;
  deleteMeeting: (id: string) => Promise<void>;
  resetMeetings: () => void;
}

export const useMeetingsStore = create<MeetingsState>((set, get) => ({
  meetings: [],
  loading: true,

  syncMeetings: () => {
    set({ loading: true });
    const q = query(collection(db, 'meetings'), orderBy('startTime', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const meetings = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
      })) as Meeting[];
      set({ meetings, loading: false });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'meetings');
      set({ loading: false });
    });

    return unsubscribe;
  },

  addMeeting: async (meetingData) => {
    try {
      await addDoc(collection(db, 'meetings'), meetingData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'meetings');
      throw error;
    }
  },

  updateMeeting: async (id, changes) => {
    try {
      await updateDoc(doc(db, 'meetings', id), changes);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `meetings/${id}`);
      throw error;
    }
  },

  deleteMeeting: async (id) => {
    try {
      // Find the meeting first so we know its date + hour for slot cleanup
      const meeting = get().meetings.find(m => m.id === id);

      await deleteDoc(doc(db, 'meetings', id));

      // Immediately free the slot in public_slots so booking page shows it available
      if (meeting?.startTime) {
        try {
          const start     = new Date(meeting.startTime);
          const dateKey   = format(start, 'yyyy-MM-dd');
          const hour      = start.getHours();
          const slotId    = `${dateKey}_${hour}`;

          // Delete the time slot lock
          await deleteDoc(doc(db, 'public_slots', slotId));

          // Delete the phone lock if clientPhone exists
          if (meeting.clientPhone) {
            const phoneSlotId = `${dateKey}_phone_${meeting.clientPhone}`;
            await deleteDoc(doc(db, 'public_slots', phoneSlotId));

            // Delete global phone lock so cancelled clients can rebook
            const phoneGlobalId = `phone_global_${meeting.clientPhone}`;
            await deleteDoc(doc(db, 'public_slots', phoneGlobalId));
          }

          // Delete global email lock so cancelled clients can rebook
          if (meeting.clientEmail) {
            const emailGlobalId = `email_global_${meeting.clientEmail.trim().toLowerCase()}`;
            await deleteDoc(doc(db, 'public_slots', emailGlobalId));
          }
        } catch {
          // Slot cleanup failure is non-critical — meeting is already deleted
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `meetings/${id}`);
      throw error;
    }
  },
  
  resetMeetings: () => set({ meetings: [], loading: false }),
}));
