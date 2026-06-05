// FILE: src/pages/PortalsHub.tsx
import React, { useState, useMemo } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useLeadsStore } from '../store/leadsStore';
import { useSettingsStore } from '../store/settingsStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ExternalLink, MessageSquare, IndianRupee, Clock, Zap, 
  CheckCircle2, Send, LayoutGrid, List, AlertCircle, ChevronRight
} from 'lucide-react';
import { Lead, PortalMilestone } from '../types';
import toast from 'react-hot-toast';

const PROJECT_VIEW_STATUSES = [
  "Paid 50%", "Project In Progress", "Revision", "Final Reminder"
];

const MAGIC_TEMPLATES = [
  "Sprint Complete 🚀",
  "Design Phase Locked 🎨",
  "Squashed Bugs 🐛",
  "Major Update Live ⚡",
  "Review Ready 👀"
];

export const PortalsHub: React.FC = () => {
  const { leads, updateLead, updateStatus } = useLeadsStore();
  const [draggedLead, setDraggedLead] = useState<string | null>(null);
  const [magicText, setMagicText] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<Record<string, 'feed' | 'milestone'>>({});

  // Only show active leads that have a portal enabled AND are in the project pipeline
  const activePortals = useMemo(() => {
    return leads.filter(l => l.portalEnabled && !['Deal Closed', 'Dead', 'Not Interested'].includes(l.status));
  }, [leads]);

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    setDraggedLead(leadId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    if (draggedLead) {
      const lead = leads.find(l => l.id === draggedLead);
      if (lead && lead.status !== newStatus) {
        await updateStatus(draggedLead, newStatus);
        
        // Atomic Activity Sync
        const newFeed = lead.activityFeed || [];
        const update = {
           id: Date.now().toString(),
           icon: '🔄',
           title: `Status: ${newStatus}`,
           description: 'Project moved to the next automated phase.',
           timestamp: new Date().toISOString()
        };
        await updateLead(draggedLead, { activityFeed: [...newFeed, update] });
        toast.success(`Moved to ${newStatus}`);
      }
    }
    setDraggedLead(null);
  };

  const isStagnant = (lastSeen?: string, dateAdded?: string) => {
    const compareDate = lastSeen || dateAdded || new Date().toISOString();
    const daysSince = (new Date().getTime() - new Date(compareDate).getTime()) / (1000 * 3600 * 24);
    return daysSince > 3;
  };

  const isActiveNow = (lastSeen?: string) => {
    if (!lastSeen) return false;
    const hoursSince = (new Date().getTime() - new Date(lastSeen).getTime()) / (1000 * 3600);
    return hoursSince < 1; // within last hour
  };

  const sendMagicUpdate = async (lead: Lead) => {
    const text = magicText[lead.id];
    if (!text?.trim()) {
      toast.error('Type an update first!');
      return;
    }
    
    const newFeed = lead.activityFeed || [];
    const update = {
       id: Date.now().toString(),
       icon: '⚡',
       title: 'Live Update',
       description: text,
       timestamp: new Date().toISOString()
    };
    await updateLead(lead.id, { activityFeed: [...newFeed, update] });
    setMagicText(prev => ({ ...prev, [lead.id]: '' }));
    toast.success('Pushed to portal!');
  };

  const toggleMilestone = async (lead: Lead, milestoneId: string) => {
      const updated: PortalMilestone[] = (lead.milestones || []).map(m => 
        m.id === milestoneId 
          ? { ...m, status: (m.status === 'done' ? 'active' : 'done') as 'done' | 'active' | 'pending', date: new Date().toISOString() } 
          : m
      );
     await updateLead(lead.id, { milestones: updated });
     toast.success('Progress updated!');
  };

  const sendNudge = (lead: Lead) => {
    const url = `${window.location.origin}/portal/${lead.portalToken || lead.id}`;
    const text = encodeURIComponent(`Hi ${lead.clinicName}! 👋\n\nI've shared a new update on your project portal! Please check it here:\n${url}`);
    window.open(`https://wa.me/91${lead.phone.replace(/\D/g, '')}?text=${text}`, '_blank');
  };

  return (
    <PageWrapper>
      <div className="mb-10 space-y-2">
        <div className="flex items-center gap-4">
           <div className="w-12 h-12 bg-violet-500 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Zap className="text-white fill-white" size={24} />
           </div>
           <div>
              <h1 className="text-3xl font-black text-text-primary flex items-center gap-2">
                Portals Hub
                <div className="px-2 py-0.5 bg-accent/10 border border-accent/20 rounded-full text-[10px] uppercase tracking-widest text-accent">Masterpiece Beta</div>
              </h1>
              <p className="text-text-muted font-medium">Synced Client Experience Control Center</p>
           </div>
        </div>
      </div>

      {/* Kanban Board - Fluid Responsiveness */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 min-h-[70vh]">
        {PROJECT_VIEW_STATUSES.map(status => {
          const columnLeads = activePortals.filter(l => l.status === status);
          return (
            <div
              key={status}
              className="flex flex-col gap-4 bg-bg-card/40 backdrop-blur-xl border border-border-subtle/50 rounded-[2.5rem] p-5"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status)}
            >
              <div className="flex justify-between items-center px-2 mb-2">
                <h3 className="font-black text-xs uppercase tracking-[0.2em] text-text-muted">{status}</h3>
                <span className="bg-bg-input px-3 py-1 rounded-full text-[10px] font-black text-accent border border-accent/10">
                  {columnLeads.length}
                </span>
              </div>

              <div className="space-y-4 flex-1">
                {columnLeads.map(lead => {
                   const stagnant = isStagnant(lead.portalLastSeen, lead.lastContact);
                   const online = isActiveNow(lead.portalLastSeen);
                   const isMilestoneMode = mode[lead.id] === 'milestone';

                   return (
                     <motion.div
                       layout
                       draggable
                       onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, lead.id)}
                       key={lead.id}
                       initial={{ opacity: 0, scale: 0.95 }}
                       animate={{ opacity: 1, scale: 1 }}
                       className={`group relative bg-bg-surface/80 backdrop-blur-md border-2 rounded-3xl p-4 space-y-4 cursor-grab active:cursor-grabbing hover:shadow-2xl hover:shadow-violet-500/5 transition-all
                        ${stagnant ? 'border-amber-500/20' : 'border-border-subtle/50 hover:border-accent'}`}
                     >
                       {/* Pulse Indicator Glow */}
                       {online && (
                         <div className="absolute -inset-[1px] bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-3xl blur-[2px] -z-10 group-hover:blur-[8px] transition-all" />
                       )}

                       {/* Card Header */}
                       <div className="flex justify-between items-start">
                         <div className="space-y-0.5">
                           <h4 className="font-black text-text-primary leading-tight text-sm tracking-tight">{lead.clinicName}</h4>
                           <p className="text-[10px] font-bold text-text-muted">{lead.doctorName}</p>
                         </div>
                         <div className="flex flex-col items-end gap-1.5 shrink-0">
                           {online ? (
                             <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-500/20 shadow-lg shadow-emerald-500/10">
                               <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                               Online
                             </div>
                           ) : stagnant && (
                             <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-500 px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-amber-500/20">
                               <AlertCircle size={10} />
                               Stagnant
                             </div>
                           )}
                         </div>
                       </div>

                       {/* Stats Bar */}
                       <div className="grid grid-cols-2 gap-2">
                          <div className="bg-bg-input/50 p-2 rounded-2xl border border-white/5 flex flex-col items-center">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Views</span>
                            <span className="text-xs font-black text-text-primary">{lead.portalTotalViews || 0}</span>
                          </div>
                          <div className="bg-bg-input/50 p-2 rounded-2xl border border-white/5 flex flex-col items-center">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Score</span>
                            <span className="text-xs font-black text-amber-400">★ {lead.satisfactionRatings?.length ? lead.satisfactionRatings[lead.satisfactionRatings.length-1].rating : 5}</span>
                          </div>
                       </div>

                       {/* Control Center */}
                       <div className="space-y-2">
                          <div className="flex items-center justify-between px-1">
                             <p className="text-[9px] font-black text-text-muted uppercase tracking-widest">{isMilestoneMode ? 'Manage Milestones' : 'Instant Feed Update'}</p>
                             <button 
                                onClick={() => setMode(prev => ({ ...prev, [lead.id]: isMilestoneMode ? 'feed' : 'milestone' }))}
                                className="text-[9px] font-black text-accent bg-accent/10 px-2 py-0.5 rounded-full hover:bg-accent/20 transition-all"
                             >
                               {isMilestoneMode ? 'Switch to Feed' : 'Manage Progress'}
                             </button>
                          </div>

                          {isMilestoneMode ? (
                            <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1 no-scrollbar">
                               {(lead.milestones || []).map(m => (
                                 <button
                                   key={m.id}
                                   onClick={() => toggleMilestone(lead, m.id)}
                                   className={`w-full flex items-center justify-between p-2.5 rounded-2xl border transition-all ${
                                      m.status === 'done' 
                                        ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
                                        : 'bg-bg-base border-border-subtle text-text-muted hover:border-accent'
                                   }`}
                                 >
                                    <div className="flex items-center gap-2">
                                       <div className={`w-4 h-4 rounded-full flex items-center justify-center ${m.status === 'done' ? 'bg-emerald-500 text-white' : 'border-2 border-border-subtle'}`}>
                                          {m.status === 'done' && <CheckCircle2 size={10} />}
                                       </div>
                                       <span className="text-[11px] font-bold truncate max-w-[140px]">{m.label}</span>
                                    </div>
                                    <ChevronRight size={12} className={m.status === 'done' ? 'opacity-40' : 'opacity-20'} />
                                 </button>
                               ))}
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <div className="relative">
                                <input 
                                  type="text"
                                  className="w-full bg-bg-base border-2 border-border-subtle/50 rounded-2xl py-3 px-4 pr-12 text-xs text-text-primary focus:border-accent focus:outline-none focus:ring-0 placeholder:text-text-muted/40 font-bold"
                                  placeholder="Message to client portal..."
                                  value={magicText[lead.id] || ''}
                                  onChange={(e) => setMagicText(prev => ({ ...prev, [lead.id]: e.target.value }))}
                                  onKeyDown={(e) => e.key === 'Enter' && sendMagicUpdate(lead)}
                                />
                                <button 
                                  onClick={() => sendMagicUpdate(lead)}
                                  className="absolute right-2 top-1.5 bottom-1.5 aspect-square bg-accent text-white rounded-xl flex items-center justify-center shadow-lg shadow-accent/20 hover:scale-110 active:scale-95 transition-all"
                                >
                                  <Send size={14} className="fill-white" />
                                </button>
                              </div>
                              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                                {MAGIC_TEMPLATES.map(t => (
                                  <button 
                                    key={t}
                                    onClick={() => setMagicText(prev => ({ ...prev, [lead.id]: t }))}
                                    className="shrink-0 bg-white/5 hover:bg-white/10 text-white/60 border border-white/10 px-3 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap active:scale-95 transition-all"
                                  >
                                    {t}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                       </div>

                       {/* Action Footer */}
                       <div className="flex gap-2 pt-2 border-t border-white/5">
                          <button onClick={() => window.open(`${window.location.origin}/portal/${lead.portalToken || lead.id}`, '_blank')}
                             className="flex-1 flex justify-center items-center gap-1.5 bg-bg-base border border-border-subtle text-text-primary py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-bg-input transition-all">
                             <ExternalLink size={12} /> Live Preview
                          </button>
                          <button onClick={() => sendNudge(lead)}
                             className="flex-1 flex justify-center items-center gap-1.5 bg-green-500/10 border border-green-500/20 text-green-500 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-green-500/20 transition-all">
                             <MessageSquare size={12} /> WhatsApp
                          </button>
                       </div>
                     </motion.div>
                   );
                })}
                
                {columnLeads.length === 0 && (
                  <div className="h-32 border-2 border-dashed border-border-subtle rounded-[2rem] flex flex-col items-center justify-center text-center p-4">
                     <p className="text-[10px] font-black text-text-muted/30 uppercase tracking-[0.2em] leading-relaxed">
                        Ready for<br/>Action
                     </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </PageWrapper>
  );
};
