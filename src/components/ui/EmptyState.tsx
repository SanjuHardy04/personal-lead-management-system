// FILE: src/components/ui/EmptyState.tsx
import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon = <Inbox size={48} />,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 rounded-2xl border border-dashed border-border-subtle p-12 text-center">
      <div className="text-text-dim">{icon}</div>
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        <p className="text-sm text-text-muted">{message}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
};
