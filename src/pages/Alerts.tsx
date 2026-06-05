// FILE: src/pages/Alerts.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { AlertsPanel } from '../components/alerts/AlertsPanel';
import { Bell, ShieldCheck } from 'lucide-react';

export const Alerts: React.FC = () => {
  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-text-primary">System Alerts</h2>
            <p className="text-sm text-text-muted">Auto-detected issues requiring your attention.</p>
          </div>
          <div className="flex items-center space-x-2 text-success">
            <ShieldCheck size={20} />
            <span className="text-sm font-bold uppercase">System Healthy</span>
          </div>
        </div>

        <AlertsPanel />
      </div>
    </PageWrapper>
  );
};
