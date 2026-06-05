// FILE: src/components/leads/LeadFilters.tsx
import React from 'react';
import { Search, X, Filter } from 'lucide-react';
import { useLeadsStore } from '../../store/leadsStore';
import { Button } from '../ui/Button';
import { STAGES, CITIES } from '../../constants/constants';

export const LeadFilters: React.FC = () => {
  const { filters, setFilters, clearFilters } = useLeadsStore();

  const activeFilterCount = 
    (filters.statuses.length > 0 ? 1 : 0) + 
    (filters.cities.length > 0 ? 1 : 0) + 
    (filters.search ? 1 : 0);

  return (
    <div className="space-y-4 rounded-xl border border-border-subtle bg-bg-card p-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
          <input
            type="text"
            placeholder="Search clinic, doctor, phone..."
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            className="h-10 w-full rounded-lg border border-border-subtle bg-bg-surface pl-10 pr-4 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>

        <div className="flex items-center space-x-2">
          <select
            className="h-10 rounded-lg border border-border-subtle bg-bg-surface px-3 text-sm text-text-primary focus:outline-none"
            value={filters.statuses[0] || ''}
            onChange={(e) => setFilters({ statuses: e.target.value ? [e.target.value] : [] })}
          >
            <option value="">All Statuses</option>
            {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>

          <select
            className="h-10 rounded-lg border border-border-subtle bg-bg-surface px-3 text-sm text-text-primary focus:outline-none"
            value={filters.cities[0] || ''}
            onChange={(e) => setFilters({ cities: e.target.value ? [e.target.value] : [] })}
          >
            <option value="">All Cities</option>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {activeFilterCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-danger hover:text-danger">
            <X size={14} className="mr-1" />
            Clear ({activeFilterCount})
          </Button>
        )}
      </div>
    </div>
  );
};
