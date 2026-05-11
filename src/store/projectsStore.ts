// FILE: src/store/projectsStore.ts
import { create } from 'zustand';
import { useLeadsStore } from './leadsStore';
import { PROJECT_STATUSES } from '../constants/constants';

interface ProjectsState {
  getSlotOccupancy: () => number;
  getOverdueCount: () => number;
  getActiveProjects: () => any[];
}

export const useProjectsStore = create<ProjectsState>((_set, get) => ({
  getActiveProjects: () => {
    const leads = useLeadsStore.getState().leads;
    return leads.filter(l => !l.archived && PROJECT_STATUSES.includes(l.status));
  },

  getSlotOccupancy: () => {
    return get().getActiveProjects().length;
  },

  getOverdueCount: () => {
    const active = get().getActiveProjects();
    const now = new Date();
    return active.filter(p => p.deadline && new Date(p.deadline) < now).length;
  },
}));
