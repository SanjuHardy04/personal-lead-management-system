// FILE: src/components/leads/PriorityBadge.tsx
import React from 'react';

interface PriorityBadgeProps {
  score: number;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ score }) => {
  const getColor = (s: number) => {
    if (s >= 85) return 'bg-danger text-white';
    if (s >= 65) return 'bg-warning text-white';
    if (s >= 40) return 'bg-accent text-white';
    return 'bg-success text-white';
  };

  return (
    <div className="flex items-center space-x-2">
      <div className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${getColor(score)}`}>
        {score}
      </div>
      <span className="text-xs font-medium text-text-muted">
        {score >= 85 ? 'Critical' : score >= 65 ? 'High' : score >= 40 ? 'Medium' : 'Low'}
      </span>
    </div>
  );
};
