import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ChecklistState {
  tasks: boolean[];
  empireStreak: number;
  lastResetDate: string;
  lastCompletedDate: string;
  checklistComplete: boolean;
  completionHistory: string[];

  initializeSubsystems: (taskCount: number) => void;
  toggleTask: (index: number) => void;
  resetChecklist: () => void;
  triggerVictory: () => void;
}

const getTodayString = () => new Date().toISOString().split('T')[0];

const getYesterdayString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

export const useChecklistStore = create<ChecklistState>()(
  persist(
    (set, get) => ({
      tasks: [],
      empireStreak: 0,
      lastResetDate: '',
      lastCompletedDate: '',
      checklistComplete: false,
      completionHistory: [],

      initializeSubsystems: (taskCount) => {
        const state = get();
        const today = getTodayString();
        const yesterday = getYesterdayString();

        let newStreak = state.empireStreak;

        // Break streak if it wasn't completed today or yesterday
        if (state.lastCompletedDate !== today && state.lastCompletedDate !== yesterday && state.lastCompletedDate !== '') {
          newStreak = 0;
        }

        if (state.lastResetDate !== today) {
          // It's a new day, reset the checklist
          set({
            tasks: Array(taskCount).fill(false),
            lastResetDate: today,
            checklistComplete: false,
            empireStreak: newStreak
          });
        }
      },

      toggleTask: (index) => set((state) => {
        const newTasks = [...state.tasks];
        newTasks[index] = !newTasks[index];
        return { tasks: newTasks };
      }),

      triggerVictory: () => set((state) => {
        const today = getTodayString();
        if (state.lastCompletedDate !== today) {
          const nextHistory = state.completionHistory.includes(today)
            ? state.completionHistory
            : [...state.completionHistory, today].slice(-90);
          return {
            checklistComplete: true,
            lastCompletedDate: today,
            empireStreak: state.empireStreak + 1,
            completionHistory: nextHistory,
          };
        }
        return { checklistComplete: true };
      }),

      resetChecklist: () => set({ tasks: [], empireStreak: 0, lastResetDate: '', lastCompletedDate: '', checklistComplete: false, completionHistory: [] })
    }),
    {
      name: 'empire-checklist-store',
    }
  )
);
