// FILE: src/components/projects/DeadlineTimer.tsx
import React from 'react';
import { getDaysLeft } from '../../utils/dateHelpers';

interface DeadlineTimerProps {
  deadline: string | undefined;
}

export const DeadlineTimer: React.FC<DeadlineTimerProps> = ({ deadline }) => {
  const daysLeft = getDaysLeft(deadline);
  
  if (daysLeft === null) return <span className="text-text-dim">Not set</span>;

  const isOverdue = daysLeft < 0;
  const isUrgent = daysLeft <= 3;

  return (
    <div className={`flex items-center space-x-1.5 font-bold ${isOverdue ? 'text-danger' : isUrgent ? 'text-warning' : 'text-success'}`}>
      <span className="text-lg">{isOverdue ? `OVERDUE ${Math.abs(daysLeft)}d` : `${daysLeft}d`}</span>
      <span className="text-[10px] uppercase tracking-tighter">Remaining</span>
    </div>
  );
};
