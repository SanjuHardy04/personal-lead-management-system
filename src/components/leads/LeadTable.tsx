import React from 'react';
import { 
  Flame, 
  Snowflake, 
  Zap, 
  Info, 
  ExternalLink, 
  Phone, 
  Pencil 
} from 'lucide-react';
import { Lead } from '../../types';
import { useLeads } from '../../hooks/useLeads';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { useUIStore } from '../../store/uiStore';
import { Table } from '../ui/Table';
import { EmptyState } from '../ui/EmptyState';
import { StatusDropdown } from './StatusDropdown';
import { PriorityBadge } from './PriorityBadge';
import { LeadCard } from './LeadCard';
import { formatCurrency } from '../../utils/calculations';
import { formatRelativeDate } from '../../utils/dateHelpers';

// Helper Component for AI Scoring
const AIScoreBadge: React.FC<{ score?: 'Hot' | 'Medium' | 'Cold' }> = ({ score }) => {
  if (!score) return null;

  const configs = {
    Hot: { color: 'text-danger bg-danger/10 border-danger/20', icon: Flame, label: 'Hot', animate: 'animate-pulse' },
    Medium: { color: 'text-warning bg-warning/10 border-warning/20', icon: Zap, label: 'Med', animate: '' },
    Cold: { color: 'text-info bg-info/10 border-info/20', icon: Snowflake, label: 'Cold', animate: '' },
  };

  const { color, icon: Icon, label, animate } = configs[score];

  return (
    <div className={`flex items-center px-2 py-1 rounded-full border text-[10px] font-bold uppercase tracking-tighter ${color} ${animate}`}>
      <Icon size={12} className="mr-1" />
      {label}
    </div>
  );
};

interface LeadTableProps {
  bulkMode?: boolean;
  selectedLeadIds?: string[];
  onToggleLeadSelection?: (leadId: string, checked: boolean) => void;
}

export const LeadTable: React.FC<LeadTableProps> = ({
  bulkMode = false,
  selectedLeadIds = [],
  onToggleLeadSelection,
}) => {
  const { filteredLeads } = useLeads();
  const { openDrawer, openEditLead } = useUIStore();
  const isMobile = useMediaQuery('(max-width: 640px)');
  const isTablet = useMediaQuery('(max-width: 1024px)');

  if (filteredLeads.length === 0) {
    return <EmptyState title="No leads found" message="Try adjusting your filters or add a new lead." />;
  }

  // Mobile View
  if (isMobile) {
    return (
      <div className="grid grid-cols-1 gap-4 p-1">
        {filteredLeads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} />
        ))}
      </div>
    );
  }

  // Desktop/Tablet View
  const headers = [
    bulkMode && 'Select',
    '#',
    'AI Score',
    'Clinic / Doctor',
    'Phone',
    !isTablet && 'City',
    'Status',
    'Priority',
    !isTablet && 'Value',
    'Last Contact',
    'Action'
  ].filter(Boolean) as string[];

  return (
    <Table headers={headers}>
      {filteredLeads.map((lead, index) => (
        <tr
          key={lead.id}
          className="group hover:bg-bg-hover transition-colors cursor-pointer"
          onClick={() => openDrawer(lead.id)}
        >
          {bulkMode && (
            <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={selectedLeadIds.includes(lead.id)}
                onChange={(e) => onToggleLeadSelection?.(lead.id, e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-border-subtle"
                aria-label={`Select ${lead.clinicName}`}
              />
            </td>
          )}
          <td className="px-4 py-3 text-center">
            <span className="text-xs font-semibold text-text-muted tabular-nums">{index + 1}</span>
          </td>
          <td className="px-4 py-3">
            <AIScoreBadge score={lead.aiScore} />
          </td>
          <td className="px-4 py-3">
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-text-primary">{lead.clinicName}</span>
                {lead.portalLastSeen && (new Date().getTime() - new Date(lead.portalLastSeen).getTime() < 24 * 60 * 60 * 1000) && (
                  <span className="flex h-2 w-2 rounded-full bg-success shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" title="Active in last 24h" />
                )}
              </div>
              {lead.doctorName && <span className="text-xs text-text-muted">Dr. {lead.doctorName}</span>}
            </div>
          </td>
          <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
            <a 
              href={`https://wa.me/91${lead.phone}`} 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center space-x-2 text-accent hover:underline"
            >
              <Phone size={14} />
              <span className="font-mono text-xs">+91 {lead.phone}</span>
            </a>
          </td>
          {!isTablet && <td className="px-4 py-3 text-text-muted">{lead.city}</td>}
          <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
            <StatusDropdown leadId={lead.id} currentStatus={lead.status} />
          </td>
          <td className="px-4 py-3">
            <PriorityBadge score={lead.priority} />
          </td>
          {!isTablet && (
            <td className="px-4 py-3 font-bold text-text-primary">
              {formatCurrency(lead.dealValue)}
            </td>
          )}
          <td className="px-4 py-3 text-xs text-text-muted">
            {formatRelativeDate(lead.lastContact)}
          </td>
          <td className="px-4 py-3">
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => openEditLead(lead.id)}
                title="Edit lead"
                className="rounded-lg p-2 text-text-muted hover:bg-bg-surface hover:text-blue-400 transition-all"
              >
                <Pencil size={15} />
              </button>
              <button
                onClick={() => openDrawer(lead.id)}
                title="View details"
                className="rounded-lg p-2 text-text-muted hover:bg-bg-surface hover:text-accent transition-all"
              >
                <ExternalLink size={15} />
              </button>
            </div>
          </td>
        </tr>
      ))}
    </Table>
  );
};
