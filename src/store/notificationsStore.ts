import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface NotificationState {
  readAlertIds: string[];
  dismissedAlertIds: string[];
  markAsRead: (id: string) => void;
  dismissAlert: (id: string) => void;
  markAllAsRead: (ids: string[]) => void;
  resetNotifications: () => void;
}

export const useNotificationsStore = create<NotificationState>()(
  persist(
    (set) => ({
      readAlertIds: [],
      dismissedAlertIds: [],
      markAsRead: (id) => set((state) => {
        if (state.readAlertIds.includes(id)) return state;
        return { 
          readAlertIds: [...state.readAlertIds, id] 
        };
      }),
      dismissAlert: (id) => set((state) => {
        if (state.dismissedAlertIds.includes(id)) return state;
        return { 
          dismissedAlertIds: [...state.dismissedAlertIds, id] 
        };
      }),
      markAllAsRead: (ids) => set((state) => ({
        readAlertIds: Array.from(new Set([...state.readAlertIds, ...ids])),
      })),
      resetNotifications: () => set({ readAlertIds: [], dismissedAlertIds: [] }),
    }),
    {
      name: 'innovoice-notifications',
    }
  )
);
