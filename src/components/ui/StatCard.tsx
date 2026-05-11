// FILE: src/components/ui/StatCard.tsx
import React from 'react';
import { Card } from './Card';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: number;
  icon?: React.ReactNode;
  className?: string;
  progress?: { value: number; max: number };
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  trend,
  icon,
  className = '',
  progress,
}) => {
  return (
    <Card className={`flex flex-col justify-between ${className}`} hoverable>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-text-muted uppercase tracking-wider">{label}</p>
          <h3 className="text-2xl font-bold text-text-primary">{value}</h3>
        </div>
        {icon && <div className="rounded-lg bg-bg-surface p-2 text-accent">{icon}</div>}
      </div>
      
      {(trend !== undefined || progress) && (
        <div className="mt-4 flex items-center justify-between">
          {trend !== undefined && (
            <div className={`flex items-center text-xs font-medium ${trend >= 0 ? 'text-success' : 'text-danger'}`}>
              {trend >= 0 ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
              {Math.abs(trend).toFixed(1)}%
              <span className="ml-1 text-text-dim">vs last month</span>
            </div>
          )}
          {progress && (
            <div className="w-full">
               <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-surface">
                <div
                  className="h-full bg-accent transition-all duration-500"
                  style={{ width: `${(progress.value / progress.max) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
