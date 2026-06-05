// FILE: src/components/projects/SlotIndicator.tsx
import React from 'react';
import { useProjects } from '../../hooks/useProjects';
import { useSettingsStore } from '../../store/settingsStore';

export const SlotIndicator: React.FC = () => {
  const { slotsUsed } = useProjects();
  const { owner } = useSettingsStore();
  const max = owner.weeklySlotMax;

  return (
    <div className="flex flex-col items-end space-y-1">
      <div className="flex space-x-1">
        {[...Array(max)].map((_, i) => (
          <div 
            key={i} 
            className={`h-1.5 w-4 rounded-full ${i < slotsUsed ? 'bg-accent' : 'bg-bg-surface'}`}
          />
        ))}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
        {slotsUsed}/{max} Slots Used
      </span>
    </div>
  );
};
