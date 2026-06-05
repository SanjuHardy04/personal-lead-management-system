// FILE: src/components/leads/LeadCard.tsx
import React from 'react';
import { Lead } from '../../types';
import { Phone, MapPin, DollarSign, Calendar, ExternalLink, Pencil, Flame, Snowflake, Zap } from 'lucide-react';
import { PriorityBadge } from './PriorityBadge';
import { StatusDropdown } from './StatusDropdown';
import { formatCurrency } from '../../utils/calculations';
import { formatRelativeDate } from '../../utils/dateHelpers';
import { useUIStore } from '../../store/uiStore';

interface LeadCardProps {
  lead: Lead;
}

const AIScoreBadge: React.FC<{ score?: 'Hot' | 'Medium' | 'Cold' }> = ({ score }) => {
  if (!score) return null;

  const configs = {
    Hot: { color: 'text-danger bg-danger/10 border-danger/20', icon: Flame, label: 'Hot', animate: 'animate-pulse' },
    Medium: { color: 'text-warning bg-warning/10 border-warning/20', icon: Zap, label: 'Med', animate: '' },
    Cold: { color: 'text-info bg-info/10 border-info/20', icon: Snowflake, label: 'Cold', animate: '' },
  };

  const { color, icon: Icon, label, animate } = configs[score];

  return (
    <div className={`flex items-center px-1.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-tighter ${color} ${animate}`}>
      <Icon size={10} className="mr-1" />
      {label}
    </div>
  );
};

export const LeadCard: React.FC<LeadCardProps> = ({ lead }) => {
  const { openDrawer, openEditLead } = useUIStore();

  return (
    <div 
      onClick={() => openDrawer(lead.id)}
      className="bg-bg-card border border-border-subtle rounded-2xl p-4 shadow-sm active:scale-[0.98] transition-all cursor-pointer space-y-4"
    >
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h3 className="font-bold text-text-primary text-base">{lead.clinicName}</h3>
            {lead.portalLastSeen && (new Date().getTime() - new Date(lead.portalLastSeen).getTime() < 24 * 60 * 60 * 1000) && (
              <span className="flex h-2 w-2 rounded-full bg-success shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse" title="Active in last 24h" />
            )}
            <AIScoreBadge score={lead.aiScore} />
          </div>
          <p className="text-sm text-text-muted">Dr. {lead.doctorName}</p>
        </div>
        <PriorityBadge score={lead.priority} />
      </div>

      <div className="grid grid-cols-2 gap-3 pb-2">
        <div className="flex items-center text-xs text-text-muted">
          <MapPin size={14} className="mr-2 shrink-0 text-accent/60" />
          <span className="truncate">{lead.city}</span>
        </div>
        <div className="flex items-center text-xs text-text-muted">
          <DollarSign size={14} className="mr-1 shrink-0 text-success/60" />
          <span className="font-bold text-text-primary">{formatCurrency(lead.dealValue)}</span>
        </div>
        <div className="flex items-center text-xs text-text-muted">
          <Calendar size={14} className="mr-2 shrink-0 text-warning/60" />
          <span>{formatRelativeDate(lead.lastContact)}</span>
        </div>
        <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
          <a 
            href={`https://wa.me/91${lead.phone}`} 
            target="_blank" 
            rel="noreferrer"
            className="flex items-center space-x-1 px-2 py-1 rounded-lg bg-success/10 text-success font-mono text-[10px]"
          >
            <Phone size={12} />
            <span>Call</span>
          </a>
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
        <div className="flex-1" onClick={(e) => e.stopPropagation()}>
          <StatusDropdown leadId={lead.id} currentStatus={lead.status} />
        </div>
        <div className="flex items-center space-x-1 ml-4" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => openEditLead(lead.id)}
            className="p-2.5 rounded-xl bg-bg-app border border-border-subtle text-text-muted hover:text-accent transition-colors"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={() => openDrawer(lead.id)}
            className="p-2.5 rounded-xl bg-bg-app border border-border-subtle text-text-muted hover:text-accent transition-colors"
          >
            <ExternalLink size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
