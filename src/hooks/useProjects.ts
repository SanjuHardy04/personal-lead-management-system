// FILE: src/hooks/useProjects.ts
import { useMemo } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { useSettingsStore } from '../store/settingsStore';
import { PROJECT_STATUSES } from '../constants/constants';
import { differenceInDays, parseISO, isValid } from 'date-fns';

export const useProjects = () => {
  const { leads } = useLeadsStore();
  const { owner } = useSettingsStore();

  const activeProjects = useMemo(() => {
    return leads.filter(l => !l.archived && PROJECT_STATUSES.includes(l.status));
  }, [leads]);

  const waitlistedLeads = useMemo(() => {
    return leads.filter(l => !l.archived && l.status === 'Waitlisted');
  }, [leads]);

  const projectStats = useMemo(() => {
    const slotsUsed = activeProjects.length;
    const slotsAvailable = Math.max(0, owner.weeklySlotMax - slotsUsed);
    const overdueCount = activeProjects.filter(p => {
      if (!p.deadline || typeof p.deadline !== 'string') return false;
      const d = parseISO(p.deadline);
      return isValid(d) && differenceInDays(d, new Date()) < 0;
    }).length;

    return {
      slotsUsed,
      slotsAvailable,
      overdueCount,
      isFull: slotsUsed >= owner.weeklySlotMax,
    };
  }, [activeProjects, owner.weeklySlotMax]);

  return {
    activeProjects,
    waitlistedLeads,
    ...projectStats,
  };
};
