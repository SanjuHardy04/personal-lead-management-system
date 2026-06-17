// FILE: src/components/layout/AppShell.tsx
import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { GoalCountdownBar } from './GoalCountdownBar';
import { useUIStore } from '../../store/uiStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useLeadsStore } from '../../store/leadsStore';
import { useMeetingsStore } from '../../store/meetingsStore';
import { Toaster } from 'react-hot-toast';
import { Modal } from '../ui/Modal';
import { LeadForm } from '../leads/LeadForm';
import { EditLeadModal } from '../leads/EditLeadModal';

export const AppShell: React.FC = () => {
  const { theme } = useSettingsStore();
  const { sidebarOpen, activeModal, closeModal } = useUIStore();
  const { syncLeads } = useLeadsStore();
  const { syncMeetings } = useMeetingsStore();

  useEffect(() => {
    const unsubscribeLeads = syncLeads();
    const unsubscribeMeetings = syncMeetings();
    return () => {
      unsubscribeLeads();
      unsubscribeMeetings();
    };
  }, [syncLeads, syncMeetings]);

  return (
    <div className={`min-h-screen ${theme} bg-bg-app`}>
      <Sidebar />
      <div 
        className={`
          transition-all min-h-screen ${sidebarOpen ? 'lg:pl-[240px]' : 'lg:pl-[80px]'} pl-0
          ${sidebarOpen ? 'max-lg:pointer-events-none select-none' : ''}
        `}
      >
        <Header />
        <main className="mt-16 p-4 md:p-6">
          <GoalCountdownBar />
          <Outlet />
        </main>
      </div>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: theme === 'dark' ? '#1a1d27' : '#ffffff',
            color: theme === 'dark' ? '#f1f5f9' : '#0f172a',
            border: '1px solid rgba(255,255,255,0.08)',
          },
        }}
      />

      {/* Global Modals */}
      <Modal 
        isOpen={activeModal === 'addLead'} 
        onClose={closeModal} 
        title="Add New Lead"
      >
        <LeadForm onSuccess={closeModal} />
      </Modal>

      {/* 📝 Rescue Pulse: Global Edit Manager */}
      <EditLeadModal />
    </div>
  );
};
