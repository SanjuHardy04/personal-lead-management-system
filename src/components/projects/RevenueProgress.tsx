// FILE: src/components/projects/RevenueProgress.tsx
import React from 'react';
import { ProgressBar } from '../ui/ProgressBar';
import { formatCurrency } from '../../utils/calculations';

interface RevenueProgressProps {
  revenue: number;
  total: number;
}

export const RevenueProgress: React.FC<RevenueProgressProps> = ({ revenue, total }) => {
  const balance = total - revenue;
  
  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between">
        <div className="space-y-0.5">
          <p className="text-[10px] font-bold uppercase text-text-muted">Collected</p>
          <p className="text-sm font-bold text-success">{formatCurrency(revenue)}</p>
        </div>
        <div className="space-y-0.5 text-right">
          <p className="text-[10px] font-bold uppercase text-text-muted">Balance</p>
          <p className="text-sm font-bold text-warning">{formatCurrency(balance)}</p>
        </div>
      </div>
      <ProgressBar value={revenue} max={total} color={revenue === total ? 'bg-success' : 'bg-accent'} />
    </div>
  );
};
