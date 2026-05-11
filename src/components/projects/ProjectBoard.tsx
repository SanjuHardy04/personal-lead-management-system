// FILE: src/components/projects/ProjectBoard.tsx
import React from 'react';
import { useProjects } from '../../hooks/useProjects';
import { ProjectCard } from './ProjectCard';
import { Card } from '../ui/Card';
import { Plus, LayoutGrid } from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import { useSettingsStore } from '../../store/settingsStore';

export const ProjectBoard: React.FC = () => {
  const { activeProjects, slotsUsed, slotsAvailable } = useProjects();
  const { openModal } = useUIStore();
  const { owner } = useSettingsStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="rounded-lg bg-accent/10 p-2 text-accent">
            <LayoutGrid size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-text-primary">Active Project Slots</h3>
            <p className="text-sm text-text-muted">{slotsUsed} of {owner.weeklySlotMax} slots occupied</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {[...Array(owner.weeklySlotMax)].map((_, i) => (
            <div 
              key={i} 
              className={`h-3 w-8 rounded-full transition-all ${i < slotsUsed ? 'bg-accent shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-bg-surface border border-border-subtle'}`}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {activeProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
        
        {[...Array(slotsAvailable)].map((_, i) => (
          <Card 
            key={`empty-${i}`}
            className="flex flex-col items-center justify-center space-y-3 border-dashed border-2 border-border-subtle bg-transparent min-h-[240px] group cursor-pointer hover:border-accent/50 hover:bg-accent/5 transition-all"
            onClick={() => openModal('addLead')}
          >
            <div className="rounded-full bg-bg-surface p-3 text-text-dim group-hover:text-accent group-hover:bg-accent/10 transition-all">
              <Plus size={24} />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-text-muted group-hover:text-text-primary">Available Slot</p>
              <p className="text-[10px] uppercase tracking-wider text-text-dim">Add new project</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
