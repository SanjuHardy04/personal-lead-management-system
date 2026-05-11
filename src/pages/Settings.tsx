// FILE: src/pages/Settings.tsx
import React, { useState } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { Tabs } from '../components/ui/Tabs';
import { OwnerSettings } from '../components/settings/OwnerSettings';
import { CitySettings } from '../components/settings/CitySettings';
import { TimingSettings } from '../components/settings/TimingSettings';
import { DataManager } from '../components/settings/DataManager';
import { User, MapPin, Database, BellRing } from 'lucide-react';

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('owner');

  const tabs = [
    { id: 'owner', label: 'Owner Config', icon: <User size={14} /> },
    { id: 'cities', label: 'Cities', icon: <MapPin size={14} /> },
    { id: 'timing', label: 'Alert Thresholds', icon: <BellRing size={14} /> },
    { id: 'data', label: 'Data Management', icon: <Database size={14} /> },
  ];

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-text-primary">Settings</h2>
          <p className="text-sm text-text-muted">Configure your CRM rules and manage your data.</p>
        </div>

        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        <div className="rounded-2xl border border-border-subtle bg-bg-card p-8">
          {activeTab === 'owner' && <OwnerSettings />}
          {activeTab === 'cities' && <CitySettings />}
          {activeTab === 'timing' && <TimingSettings />}
          {activeTab === 'data' && <DataManager />}
        </div>
      </div>
    </PageWrapper>
  );
};
