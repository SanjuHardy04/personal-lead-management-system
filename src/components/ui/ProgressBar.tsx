// FILE: src/components/ui/ProgressBar.tsx
import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  color?: string;
  className?: string;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  color = 'bg-accent',
  className = '',
  showLabel = false,
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`w-full space-y-1 ${className}`}>
      <div className="h-2 w-full overflow-hidden rounded-full bg-bg-surface">
        <div
          className={`h-full transition-all duration-500 ease-out ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between text-[10px] font-medium text-text-muted">
          <span>{Math.round(percentage)}%</span>
          <span>{value} / {max}</span>
        </div>
      )}
    </div>
  );
};
