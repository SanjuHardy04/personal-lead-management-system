// FILE: src/store/settingsStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppSettings, OwnerConfig, CityMarket, TimingRules, NotificationSettings } from '../types';
import { OWNER_CONFIG, MARKET_SIZE, TIMING } from '../constants/constants';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface SettingsState extends AppSettings {
  localModifiedAt: string | null;
  updateOwner: (config: Partial<OwnerConfig>) => void;
  updateCity: (name: string, size: number) => void;
  addCity: (city: CityMarket) => void;
  removeCity: (name: string) => void;
  updateTiming: (rules: Partial<TimingRules>) => void;
  updateNotifications: (settings: Partial<NotificationSettings>) => void;
  setTheme: (theme: AppSettings['theme']) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTableDensity: (density: AppSettings['tableDensity']) => void;
  resetData: () => void;
  loadFromFirestore: () => Promise<void>;
  saveAllToFirestore: () => Promise<boolean>;
}

const defaultCities: CityMarket[] = Object.entries(MARKET_SIZE).map(([name, marketSize]) => ({
  name,
  marketSize,
}));

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      owner: OWNER_CONFIG,
      cities: defaultCities,
      timing: TIMING,
      notifications: {
        whatsappEnabled: false,
        whatsappDailySummary: true,
        whatsappCriticalAlerts: true,
      },
      theme: 'dark',
      sidebarCollapsed: false,
      tableDensity: 'comfortable',
      localModifiedAt: null,

      updateOwner: (config) => set((state) => ({
        owner: { ...state.owner, ...config },
        localModifiedAt: new Date().toISOString(),
      })),

      updateCity: (name, size) => set((state) => ({
        cities: state.cities.map(c => c.name === name ? { ...c, marketSize: size } : c),
        localModifiedAt: new Date().toISOString(),
      })),

      addCity: (city) => set((state) => ({
        cities: [...state.cities, city],
        localModifiedAt: new Date().toISOString(),
      })),

      removeCity: (name) => set((state) => ({
        cities: state.cities.filter(c => c.name !== name),
        localModifiedAt: new Date().toISOString(),
      })),

      updateTiming: (rules) => set((state) => ({
        timing: { ...state.timing, ...rules },
        localModifiedAt: new Date().toISOString(),
      })),

      updateNotifications: (notifications) => set((state) => ({
        notifications: { ...state.notifications, ...notifications },
        localModifiedAt: new Date().toISOString(),
      })),

      setTheme: (theme) => set({ theme }),

      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),

      setTableDensity: (tableDensity) => set({ tableDensity }),

      resetData: () => set({
        owner: OWNER_CONFIG,
        cities: defaultCities,
        timing: TIMING,
        notifications: {
          whatsappEnabled: false,
          whatsappDailySummary: true,
          whatsappCriticalAlerts: true,
        },
        theme: 'dark',
        sidebarCollapsed: false,
        tableDensity: 'comfortable',
        localModifiedAt: null,
      }),

      loadFromFirestore: async () => {
        if (!db) return;
        try {
          // Read local modification timestamp to avoid overwriting newer local changes
          const localModifiedAt = useSettingsStore.getState().localModifiedAt;

          const snap = await getDoc(doc(db, 'settings', 'owner'));
          if (snap.exists()) {
            const data = snap.data();
            // Only apply Firebase data if it's newer than our last local change,
            // or if we have no local changes yet (first time load)
            if (!localModifiedAt || (data.updatedAt && data.updatedAt >= localModifiedAt)) {
              set((state) => ({ owner: { ...state.owner, ...data } }));
            }
          }

          const citiesSnap = await getDoc(doc(db, 'settings', 'cities'));
          if (citiesSnap.exists()) {
            const data = citiesSnap.data();
            if (data.cities && Array.isArray(data.cities)) {
              if (!localModifiedAt || (data.updatedAt && data.updatedAt >= localModifiedAt)) {
                // Merge: add any new cities from defaultCities not already present
                const savedNames = new Set(data.cities.map((c: CityMarket) => c.name));
                const missing = defaultCities.filter(c => !savedNames.has(c.name));
                set({ cities: [...data.cities, ...missing] });
              }
            }
          }

          const timingSnap = await getDoc(doc(db, 'settings', 'timing'));
          if (timingSnap.exists()) {
            const data = timingSnap.data();
            if (!localModifiedAt || (data.updatedAt && data.updatedAt >= localModifiedAt)) {
              set((state) => ({ timing: { ...state.timing, ...data } }));
            }
          }

          const notifSnap = await getDoc(doc(db, 'settings', 'notifications'));
          if (notifSnap.exists()) {
            const data = notifSnap.data();
            if (!localModifiedAt || (data.updatedAt && data.updatedAt >= localModifiedAt)) {
              set((state) => ({ notifications: { ...state.notifications, ...data } }));
            }
          }
        } catch (err) {
          console.log('Could not load settings from cloud');
        }
      },

      saveAllToFirestore: async () => {
        if (!db) return false;
        const state = useSettingsStore.getState();
        const now = new Date().toISOString();
        try {
          await setDoc(doc(db, 'settings', 'owner'), { ...state.owner, updatedAt: now }, { merge: true });
          await setDoc(doc(db, 'settings', 'cities'), { cities: state.cities, updatedAt: now }, { merge: true });
          await setDoc(doc(db, 'settings', 'timing'), { ...state.timing, updatedAt: now }, { merge: true });
          await setDoc(doc(db, 'settings', 'notifications'), { ...state.notifications, updatedAt: now }, { merge: true });
          await setDoc(doc(db, 'settings', 'global'), {
            ownerName: state.owner.name,
            niche: state.owner.niche,
            upiId: state.owner.upiId,
            currency: state.owner.currency,
            googleMeetLink: state.owner.googleMeetLink,
            updatedAt: now,
          }, { merge: true });
          // After a successful save, update localModifiedAt to match so next
          // loadFromFirestore will correctly apply Firebase data (same timestamp)
          set({ localModifiedAt: now });
          return true;
        } catch (err) {
          console.error('Failed to save to Firestore:', err);
          return false;
        }
      },
    }),
    {
      name: 'crm_settings',
    }
  )
);
