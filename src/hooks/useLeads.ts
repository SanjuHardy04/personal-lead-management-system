// FILE: src/hooks/useLeads.ts
import { useMemo } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { Lead } from '../types';

export const useLeads = () => {
  const { leads, filters } = useLeadsStore();

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      if (lead.archived) return false;

      const searchMatch = !filters.search || 
        lead.clinicName.toLowerCase().includes(filters.search.toLowerCase()) ||
        (lead.doctorName || '').toLowerCase().includes(filters.search.toLowerCase()) ||
        lead.phone.includes(filters.search);

      const statusMatch = filters.statuses.length === 0 || filters.statuses.includes(lead.status);
      const cityMatch = filters.cities.length === 0 || filters.cities.includes(lead.city);
      const typeMatch = filters.projectTypes.length === 0 || filters.projectTypes.includes(lead.projectType);
      const sourceMatch = filters.sources.length === 0 || filters.sources.includes(lead.source);
      const scopeMatch = filters.scope.length === 0 || filters.scope.includes(lead.scopeConfirmed);
      const priorityMatch = lead.priority >= filters.priorityRange[0] && lead.priority <= filters.priorityRange[1];

      return searchMatch && statusMatch && cityMatch && typeMatch && sourceMatch && scopeMatch && priorityMatch;
    });
  }, [leads, filters]);

  const archivedLeads = useMemo(() => {
    return leads.filter(l => l.archived);
  }, [leads]);

  return {
    allLeads: leads,
    filteredLeads,
    archivedLeads,
  };
};
