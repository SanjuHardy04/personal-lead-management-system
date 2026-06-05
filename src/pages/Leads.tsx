// FILE: src/pages/Leads.tsx
import React, { useState } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { LeadTable } from '../components/leads/LeadTable';
import { LeadFilters } from '../components/leads/LeadFilters';
import { LeadDetailDrawer } from '../components/leads/LeadDetailDrawer';
import { ImportModal } from '../components/leads/ImportModal';
import { EditLeadModal } from '../components/leads/EditLeadModal';
import { useUIStore } from '../store/uiStore';
import { useLeads } from '../hooks/useLeads';
import { Button } from '../components/ui/Button';
import { Plus, Download, Upload } from 'lucide-react';
import { useLeadsStore } from '../store/leadsStore';
import toast from 'react-hot-toast';

export const Leads: React.FC = () => {
  const { activeModal, closeModal, openModal, editLeadId } = useUIStore();
  const { filteredLeads } = useLeads();
  const { bulkMarkDead } = useLeadsStore();
  const [showImport, setShowImport] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  const selectedCount = selectedLeadIds.length;
  const allVisibleSelected = filteredLeads.length > 0 && filteredLeads.every((lead) => selectedLeadIds.includes(lead.id));

  const handleToggleLeadSelection = (leadId: string, checked: boolean) => {
    setSelectedLeadIds((prev) => {
      if (checked) return prev.includes(leadId) ? prev : [...prev, leadId];
      return prev.filter((id) => id !== leadId);
    });
  };

  const handleToggleSelectAllVisible = (checked: boolean) => {
    if (checked) {
      const visibleIds = filteredLeads.map((lead) => lead.id);
      setSelectedLeadIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
      return;
    }

    const visibleIdSet = new Set(filteredLeads.map((lead) => lead.id));
    setSelectedLeadIds((prev) => prev.filter((id) => !visibleIdSet.has(id)));
  };

  const handleBulkMarkDead = async () => {
    if (selectedLeadIds.length === 0 || bulkLoading) return;

    try {
      setBulkLoading(true);
      const updatedCount = await bulkMarkDead(selectedLeadIds);
      setSelectedLeadIds([]);
      toast.success(`${updatedCount} lead${updatedCount === 1 ? '' : 's'} moved to Dead and archived`);
    } catch (error) {
      console.error('Bulk mark dead failed:', error);
      toast.error('Failed to update selected leads');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleToggleBulkMode = () => {
    setBulkMode((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedLeadIds([]);
      }
      return next;
    });
  };

  return (
    <PageWrapper>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Lead Management</h2>
            <p className="text-sm text-text-muted">Track and convert your dental clinic prospects.</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant={bulkMode ? 'primary' : 'outline'} size="sm" onClick={handleToggleBulkMode}>
              {bulkMode ? 'Exit Bulk Mode' : 'Bulk Mode'}
            </Button>
            <Button variant="outline" size="sm">
              <Download size={16} className="mr-2" /> Export
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowImport(true)}>
              <Upload size={16} className="mr-2" /> Import
            </Button>
            <Button onClick={() => openModal('addLead')}>
              <Plus size={18} className="mr-2" /> Add Lead
            </Button>
          </div>
        </div>

        <LeadFilters />

        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-text-muted">
            Showing{' '}
            <span className="font-semibold text-text-primary">{filteredLeads.length}</span>{' '}
            {filteredLeads.length === 1 ? 'lead' : 'leads'}
          </span>
          {bulkMode && (
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-text-muted">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={(e) => handleToggleSelectAllVisible(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-border-subtle"
                />
                Select all visible
              </label>
              <Button
                size="sm"
                variant="outline"
                onClick={handleBulkMarkDead}
                disabled={selectedCount === 0 || bulkLoading}
              >
                {bulkLoading ? 'Updating...' : `Mark Dead (${selectedCount})`}
              </Button>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border-subtle bg-bg-card overflow-hidden">
          <LeadTable
            bulkMode={bulkMode}
            selectedLeadIds={selectedLeadIds}
            onToggleLeadSelection={handleToggleLeadSelection}
          />
        </div>
      </div>

      <LeadDetailDrawer />
      {showImport && <ImportModal onClose={() => setShowImport(false)} />}
    </PageWrapper>
  );
};
