// FILE: src/pages/Archive.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useLeads } from '../hooks/useLeads';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { formatDateTime } from '../utils/dateHelpers';
import { formatCurrency } from '../utils/calculations';
import { Archive as ArchiveIcon, RefreshCw, Search } from 'lucide-react';
import { useLeadsStore } from '../store/leadsStore';
import toast from 'react-hot-toast';

import { useMediaQuery } from '@/hooks/useMediaQuery';

export const Archive: React.FC = () => {
  const { archivedLeads } = useLeads();
  const { reactivateLead } = useLeadsStore();
  const isMobile = useMediaQuery('(max-width: 768px)');

  const handleReactivate = async (id: string) => {
    try {
      await reactivateLead(id);
      toast.success('Lead reactivated — check your active leads');
    } catch {
      toast.error('Failed to reactivate lead');
    }
  };

  return (
    <PageWrapper>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Archived Leads</h2>
            <p className="text-sm text-text-muted">Historical data and lost opportunities.</p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
            <input
              type="text"
              placeholder="Search archive..."
              className="h-10 w-full rounded-xl border border-border-subtle bg-bg-card pl-10 pr-4 text-sm text-text-primary focus:border-accent focus:outline-none transition-all"
            />
          </div>
        </div>

        {isMobile ? (
          <div className="grid grid-cols-1 gap-4">
            {archivedLeads.map((l) => (
              <div key={l.id} className="bg-bg-card border border-border-subtle rounded-2xl p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-text-primary">{l.clinicName}</h3>
                  <Badge variant="outline">{l.status}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-text-muted">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-text-dim mb-0.5">Archived On</p>
                    <p>{formatDateTime(l.archivedAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-text-dim mb-0.5">Value</p>
                    <p className="font-bold text-text-primary">{formatCurrency(l.dealValue)}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-border-subtle flex items-center justify-between">
                  <p className="text-xs italic text-text-dim truncate max-w-[150px]">{l.archiveReason || 'No reason provided'}</p>
                  <Button variant="ghost" size="sm" onClick={() => handleReactivate(l.id)} className="text-accent hover:bg-accent/10">
                    <RefreshCw size={14} className="mr-1" /> Reactivate
                  </Button>
                </div>
              </div>
            ))}
            {archivedLeads.length === 0 && (
              <div className="py-12 text-center bg-bg-card border border-dashed border-border-subtle rounded-2xl">
                <p className="text-sm text-text-dim italic">No archived leads found.</p>
              </div>
            )}
          </div>
        ) : (
          <Table headers={['Clinic', 'Status', 'Archived On', 'Reason', 'Value', 'Action']}>
            {archivedLeads.map((l) => (
              <tr key={l.id} className="hover:bg-bg-hover transition-colors">
                <td className="px-4 py-3 font-bold text-text-primary">{l.clinicName}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline">{l.status}</Badge>
                </td>
                <td className="px-4 py-3 text-xs text-text-muted">{formatDateTime(l.archivedAt)}</td>
                <td className="px-4 py-3 text-xs text-text-muted truncate max-w-[150px]">{l.archiveReason || '—'}</td>
                <td className="px-4 py-3 font-bold text-text-primary">{formatCurrency(l.dealValue)}</td>
                <td className="px-4 py-3">
                  <Button variant="ghost" size="sm" onClick={() => handleReactivate(l.id)}>
                    <RefreshCw size={14} className="mr-1" /> Reactivate
                  </Button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </div>
    </PageWrapper>
  );
};
