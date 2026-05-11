// FILE: src/components/ui/AlertBanner.tsx
import React from 'react';
import { AlertCircle, Info, CheckCircle, AlertTriangle } from 'lucide-react';

interface AlertBannerProps {
  title: string;
  message: string;
  variant?: 'info' | 'success' | 'warning' | 'danger';
  className?: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  title,
  message,
  variant = 'info',
  className = '',
}) => {
  const variants = {
    info: { bg: 'bg-info/10', border: 'border-info/20', text: 'text-info', icon: <Info size={18} /> },
    success: { bg: 'bg-success/10', border: 'border-success/20', text: 'text-success', icon: <CheckCircle size={18} /> },
    warning: { bg: 'bg-warning/10', border: 'border-warning/20', text: 'text-warning', icon: <AlertTriangle size={18} /> },
    danger: { bg: 'bg-danger/10', border: 'border-danger/20', text: 'text-danger', icon: <AlertCircle size={18} /> },
  };

  const v = variants[variant];

  return (
    <div className={`flex items-start space-x-3 rounded-xl border p-4 ${v.bg} ${v.border} ${className}`}>
      <div className={v.text}>{v.icon}</div>
      <div className="space-y-1">
        <h4 className={`text-sm font-bold ${v.text}`}>{title}</h4>
        <p className="text-xs text-text-primary/80">{message}</p>
      </div>
    </div>
  );
};
