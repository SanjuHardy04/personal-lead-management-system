import React from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { Bell, MessageSquare, ShieldAlert, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export const NotificationSettings: React.FC = () => {
  const { notifications, updateNotifications, saveAllToFirestore } = useSettingsStore();

  const handleToggle = async (key: keyof typeof notifications, value: boolean) => {
    updateNotifications({ [key]: value });
    const success = await saveAllToFirestore();
    if (!success) {
      toast.error('Cloud save failed. Saved locally only.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h3 className="text-lg font-bold text-text-primary">Notification Preferences</h3>
        <p className="text-sm text-text-muted">Configure how and when you receive alerts.</p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 rounded-xl bg-bg-surface border border-border-subtle">
          <div className="flex items-center space-x-4">
            <div className="p-2 rounded-lg bg-success/10 text-success">
              <MessageSquare size={20} />
            </div>
            <div>
              <p className="font-medium text-text-primary">WhatsApp Notifications</p>
              <p className="text-xs text-text-muted">Send system alerts directly to your WhatsApp.</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              className="sr-only peer" 
              checked={notifications.whatsappEnabled}
              onChange={(e) => handleToggle('whatsappEnabled', e.target.checked)}
            />
            <div className="w-11 h-6 bg-bg-card peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-success"></div>
          </label>
        </div>

        {notifications.whatsappEnabled && (
          <div className="ml-8 space-y-4 border-l-2 border-border-subtle pl-6 py-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell size={16} className="text-text-muted" />
                <span className="text-sm text-text-primary">Daily Summary</span>
              </div>
              <input 
                type="checkbox" 
                className="rounded border-border-subtle bg-bg-card text-accent focus:ring-accent"
                checked={notifications.whatsappDailySummary}
                onChange={(e) => handleToggle('whatsappDailySummary', e.target.checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <ShieldAlert size={16} className="text-danger" />
                <span className="text-sm text-text-primary">Critical Alerts (Instant)</span>
              </div>
              <input 
                type="checkbox" 
                className="rounded border-border-subtle bg-bg-card text-accent focus:ring-accent"
                checked={notifications.whatsappCriticalAlerts}
                onChange={(e) => handleToggle('whatsappCriticalAlerts', e.target.checked)}
              />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 rounded-xl bg-accent/5 border border-accent/10 flex items-start space-x-3">
        <CheckCircle2 size={18} className="text-accent mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-medium text-text-primary">Setup Instructions</p>
          <p className="text-xs text-text-muted leading-relaxed">
            To receive WhatsApp alerts, ensure your Twilio credentials and target WhatsApp number are configured in the environment variables. 
            The system uses the <code className="bg-bg-surface px-1 rounded text-accent">USER_WHATSAPP_NUMBER</code> provided in your secrets.
          </p>
        </div>
      </div>
    </div>
  );
};
