// FILE: src/components/portal/ProjectStats.tsx
import React from 'react';
import { Target, TrendingUp, Clock, AlertCircle, BarChart3, Zap, Heart } from 'lucide-react';
import { Lead } from '../../types';
import { getProgressForStatus, getProgressFromMilestones } from '../../utils/portalUtils';
import { getDaysLeft } from '../../utils/dateHelpers';

interface ProjectStatsProps {
  lead: Lead;
  accentColor: string;
}

export const ProjectStats: React.FC<ProjectStatsProps> = ({ lead, accentColor }) => {
  const progress = getProgressFromMilestones(lead.milestones ?? []) ?? getProgressForStatus(lead.status);
  const daysLeft = getDaysLeft(lead.deadline || '');
  
  const metrics = [
    { label: 'Project Health', value: progress > 80 ? 'Perfect' : progress > 50 ? 'Steady' : 'Starting', icon: <Heart size={16} />, color: '#10B981' },
    { label: 'Days Remaining', value: daysLeft || 'N/A', icon: <Clock size={16} />, color: accentColor },
    { label: 'Completion', value: `${progress}%`, icon: <Target size={16} />, color: '#F59E0B' },
    { label: 'Momentum', value: lead.revenue > 0 ? 'High' : 'Active', icon: <Zap size={16} />, color: '#8B5CF6' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-white/5 border border-white/10" style={{ color: accentColor }}>
            <BarChart3 size={20} />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest text-white">Project Intelligence</h3>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">Live performance & timeline health</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:bg-white/[0.04]">
            <div className="flex items-center justify-between mb-3 text-white/30">
              <span className="p-1.5 rounded-lg bg-white/5" style={{ color: m.color }}>{m.icon}</span>
              <TrendingUp size={12} className="opacity-0 group-hover:opacity-100" />
            </div>
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{typeof m.label === 'string' ? m.label : String(m.label || '')}</p>
            <p className="text-lg font-black text-white mt-1 leading-none">
              {typeof m.value === 'string' || typeof m.value === 'number' ? m.value : (typeof m.value === 'object' && m.value !== null ? JSON.stringify(m.value) : String(m.value || ''))}
            </p>
          </div>
        ))}
      </div>

      {/* Progress Sync Bar */}
      <div className="relative h-4 w-full overflow-hidden rounded-full bg-white/5 p-1 border border-white/5">
        <div 
          className="h-full rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(255,255,255,0.1)]"
          style={{ width: `${progress}%`, backgroundColor: accentColor }}
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-[9px] font-black text-white uppercase tracking-[0.3em]">{progress}% Complete</span>
        </div>
      </div>
    </div>
  );
};

export default ProjectStats;

