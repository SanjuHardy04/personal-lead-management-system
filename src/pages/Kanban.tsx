// FILE: src/pages/Kanban.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useLeads } from '../hooks/useLeads';
import { STAGES, STAGE_COLORS } from '../constants/constants';
import { Card } from '../components/ui/Card';
import { PriorityBadge } from '../components/leads/PriorityBadge';
import { formatCurrency } from '../utils/calculations';
import { formatRelativeDate } from '../utils/dateHelpers';
import { useUIStore } from '../store/uiStore';
import { LeadDetailDrawer } from '../components/leads/LeadDetailDrawer';

import { motion, AnimatePresence } from 'framer-motion';

export const Kanban: React.FC = () => {
  const { filteredLeads } = useLeads();
  const { openDrawer } = useUIStore();

  const groups = [
    { 
      name: 'Outreach', 
      color: '#3b82f6',
      stages: ['New', 'Outreached', 'Follow-Up 1', 'Follow-Up 2'] 
    },
    { 
      name: 'Conversion', 
      color: '#06b6d4',
      stages: ['Interested', 'Meeting Booked', 'Meeting Done', 'Proposal Sent'] 
    },
    { 
      name: 'Closing', 
      color: '#f59e0b',
      stages: ['Negotiating', 'Contract Sent'] 
    },
    { 
      name: 'Project', 
      color: '#22c55e',
      stages: ['Paid 50%', 'Project In Progress', 'Revision', 'Final Reminder', 'Full Paid'] 
    },
  ];

  const getProgress = (status: string) => {
    const index = STAGES.findIndex(s => s.id === status);
    return index === -1 ? 0 : ((index + 1) / STAGES.length) * 100;
  };

  return (
    <PageWrapper>
      <div className="flex h-[calc(100vh-140px)] gap-6 overflow-x-auto pb-4 scroll-smooth custom-scrollbar">
        {groups.map((group, groupIdx) => (
          <motion.div 
            key={group.name} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: groupIdx * 0.1 }}
            className="flex flex-col gap-4 min-w-[320px] bg-bg-card/30 rounded-xl p-3 border border-border-subtle"
          >
            <div className="flex items-center justify-between px-2 mb-2">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 rounded-full" style={{ backgroundColor: group.color }} />
                <h3 className="font-bold text-text-primary uppercase tracking-widest text-[10px]">{group.name}</h3>
              </div>
              <span className="rounded-full bg-bg-surface px-2 py-0.5 text-[10px] font-bold text-text-muted">
                {filteredLeads.filter(l => group.stages.includes(l.status)).length}
              </span>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar scroll-smooth relative">
              {/* Vertical Pipeline Line */}
              <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-border-subtle z-0" />

              {group.stages.map((stageId) => {
                const stageLeads = filteredLeads.filter(l => l.status === stageId);
                const colors = STAGE_COLORS[stageId];
                
                return (
                  <div key={stageId} className="space-y-3 relative z-10">
                    <div className="flex items-center space-x-3 px-1">
                      <div 
                        className="h-4 w-4 rounded-full border-2 border-bg-card flex items-center justify-center shadow-lg" 
                        style={{ backgroundColor: colors.text }}
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                      </div>
                      <span className="text-[10px] font-bold uppercase text-text-dim tracking-tighter bg-bg-app/80 px-2 py-0.5 rounded-md">
                        {stageId}
                      </span>
                    </div>
                    
                    <div className="pl-6 space-y-3">
                      <AnimatePresence mode="popLayout">
                        {stageLeads.map((lead, idx) => (
                          <motion.div
                            key={lead.id}
                            layout
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: idx * 0.05 }}
                          >
                            <Card 
                              hoverable 
                              className="p-3 space-y-3 cursor-pointer border-l-2"
                              style={{ borderLeftColor: colors.text }}
                              onClick={() => openDrawer(lead.id)}
                            >
                              <div className="space-y-1">
                                <div className="flex justify-between items-start">
                                  <h4 className="text-sm font-bold text-text-primary line-clamp-1">{lead.clinicName}</h4>
                                  <PriorityBadge score={lead.priority} />
                                </div>
                                {lead.doctorName && <p className="text-[10px] text-text-muted">Dr. {lead.doctorName}</p>}
                              </div>
                              
                              {/* Progress Bar */}
                              <div className="space-y-1">
                                <div className="flex justify-between text-[8px] font-bold text-text-dim uppercase">
                                  <span>Progress</span>
                                  <span>{Math.round(getProgress(lead.status))}%</span>
                                </div>
                                <div className="h-1 w-full bg-bg-surface rounded-full overflow-hidden">
                                  <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${getProgress(lead.status)}%` }}
                                    className="h-full rounded-full"
                                    style={{ backgroundColor: colors.text }}
                                  />
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between pt-2 border-t border-border-subtle text-[10px]">
                                <span className="font-bold text-text-primary">{formatCurrency(lead.dealValue)}</span>
                                <span className="text-text-dim">{formatRelativeDate(lead.lastContact)}</span>
                              </div>
                            </Card>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      
                      {stageLeads.length === 0 && (
                        <div className="h-12 border border-dashed border-border-subtle rounded-lg flex items-center justify-center">
                          <span className="text-[9px] text-text-muted uppercase tracking-widest">Empty Stage</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>
      <LeadDetailDrawer />
    </PageWrapper>
  );
};
