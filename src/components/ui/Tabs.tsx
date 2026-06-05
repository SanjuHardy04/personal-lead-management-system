// FILE: src/components/ui/Tabs.tsx
import React from 'react';

interface TabsProps {
  tabs: { id: string; label: string; icon?: React.ReactNode }[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, className = '' }) => {
  return (
    <div className={`flex space-x-1 rounded-xl bg-bg-surface p-1.5 overflow-x-auto scrollbar-hide select-none ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`
            flex items-center justify-center space-x-2 rounded-lg px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap
            ${activeTab === tab.id 
              ? 'bg-bg-card text-text-primary shadow-lg shadow-black/20 ring-1 ring-white/10' 
              : 'text-text-muted hover:text-text-primary hover:bg-white/5'}
          `}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
};
