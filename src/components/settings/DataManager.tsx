// FILE: src/components/settings/DataManager.tsx
import React, { useState } from 'react';
import { useLeadsStore } from '../../store/leadsStore';
import { useMeetingsStore } from '../../store/meetingsStore';
import { useChecklistStore } from '../../store/useChecklistStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useUIStore } from '../../store/uiStore';
import { useDailyBriefing } from '../../hooks/useDailyBriefing';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { convertToCSV, downloadCSV } from '../../utils/exportHelpers';
import { Download, Upload, Trash2, Database, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { collection, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export const DataManager: React.FC = () => {
  const { leads, resetLeads } = useLeadsStore();
  const { meetings, resetMeetings } = useMeetingsStore();
  const { resetChecklist } = useChecklistStore();
  const { resetData } = useSettingsStore();
  const { resetUI } = useUIStore();
  const { sendBriefing } = useDailyBriefing();
  
  const [showResetSettings, setShowResetSettings] = useState(false);
  const [showClearAll, setShowClearAll] = useState(false);

  const handleExportCSV = () => {
    const csv = convertToCSV(leads);
    downloadCSV(csv, `CRM_Export_${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('CSV Exported');
  };

  const handleResetSettings = () => {
    resetData();
    toast.success('Settings reset');
  };

  const handleClearAll = async () => {
    try {
      toast.loading('Wiping all leads and activity... please wait.', { id: 'wipe' });
      
      // 1. Clear all operational CRM collections (Zero Start)
      // We skip 'settings' and 'users' per your request to keep your profile.
      const collectionsToClear = [
        'leads',
        'meetings',
        'public_slots',
        'public_portals',
        'portal_activities',
        'vault_files'
      ];

      for (const collName of collectionsToClear) {
        console.log(`Clearing ${collName}...`);
        const snapshot = await getDocs(collection(db, collName));
        const docs = snapshot.docs;
        
        // Chunk by 500 for Firestore batch limits
        for (let i = 0; i < docs.length; i += 500) {
          const batchChunk = writeBatch(db);
          docs.slice(i, i + 500).forEach(docSnap => {
            batchChunk.delete(docSnap.ref);
          });
          await batchChunk.commit();
        }
      }
      
      // 2. FORCE reset memory state to prevent stale data from re-persisting
      resetLeads();
      resetMeetings();
      resetChecklist();
      resetUI();
      
      // 3. Clear all browser persistence
      localStorage.clear();
      sessionStorage.clear();
      
      toast.success('System cleared successfully. Reloading...', { id: 'wipe' });
      
      // 4. Force a hard reload to start from zero
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
    } catch (error) {
      console.error('Error clearing data:', error);
      toast.error('Failed to clear some data. Please check connection.', { id: 'wipe' });
    }
  };

  const handleTestTelegram = async () => {
    try {
      const response = await fetch('/api/notify/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: '🚀 *CRM Telegram Integration Active*\nThis is a test message from your CRM.' }),
      });
      
      if (response.ok) {
        toast.success('Test message sent!');
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to send test message');
      }
    } catch (error) {
      toast.error('Connection error');
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6 space-y-4">
          <div className="flex items-center space-x-3 text-accent">
            <Send size={24} />
            <h4 className="font-bold text-text-primary">Telegram Integration</h4>
          </div>
          <p className="text-sm text-text-muted">Receive real-time alerts on your Telegram. Configure `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in your environment variables.</p>
          <div className="flex flex-col gap-2">
            <Button variant="outline" className="w-full" onClick={handleTestTelegram}>
              Send Test Notification
            </Button>
            <Button variant="secondary" className="w-full" onClick={sendBriefing}>
              Send Today's Daily Briefing
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6 space-y-4">
          <div className="flex items-center space-x-3 text-accent">
            <Download size={24} />
            <h4 className="font-bold text-text-primary">Export Data</h4>
          </div>
          <p className="text-sm text-text-muted">Download your entire lead database as a CSV file for backup or external analysis.</p>
          <Button variant="outline" className="w-full" onClick={handleExportCSV}>
            Download Leads CSV
          </Button>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-bg-surface p-6 space-y-4">
          <div className="flex items-center space-x-3 text-warning">
            <Database size={24} />
            <h4 className="font-bold text-text-primary">System Reset</h4>
          </div>
          <p className="text-sm text-text-muted">Reset all application settings, city market sizes, and timing rules to defaults.</p>
          <div className="flex flex-col gap-2">
            <Button variant="outline" className="w-full" onClick={() => setShowResetSettings(true)}>
              Reset Settings
            </Button>
            <Button variant="outline" className="w-full text-danger hover:bg-danger/10" onClick={() => setShowClearAll(true)}>
              Clear All Data (Zero Start)
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-border-subtle p-12 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-bg-surface text-text-dim">
          <Upload size={32} />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-text-primary">Import Leads</h4>
          <p className="text-sm text-text-muted">Drag and drop a CSV file here to bulk import leads.</p>
        </div>
        <input type="file" className="hidden" id="csv-upload" accept=".csv" />
        <Button variant="secondary" onClick={() => document.getElementById('csv-upload')?.click()}>
          Select CSV File
        </Button>
      </div>

      <ConfirmDialog
        isOpen={showResetSettings}
        onClose={() => setShowResetSettings(false)}
        onConfirm={handleResetSettings}
        title="Reset Settings"
        message="Are you sure you want to reset ALL settings? This does not delete leads."
      />

      <ConfirmDialog
        isOpen={showClearAll}
        onClose={() => setShowClearAll(false)}
        onConfirm={handleClearAll}
        title="CRITICAL: Zero Start Reset"
        message="This will delete ALL leads, reset all revenue data, and restore all settings to zero. This action cannot be undone."
        confirmText="Reset Everything"
        requireTypeToDelete={true}
      />
    </div>
  );
};
