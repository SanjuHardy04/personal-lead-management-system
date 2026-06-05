import React from 'react';
import { useAlerts } from '../../hooks/useAlerts';
import { AlertBanner } from '../ui/AlertBanner';
import { Button } from '../ui/Button';
import { useUIStore } from '../../store/uiStore';
import { EmptyState } from '../ui/EmptyState';
import { useLeadsStore } from '../../store/leadsStore';
import { useNotificationsStore } from '../../store/notificationsStore';
import { Bell, History, Send, CheckCheck, Trash2, CheckCircle2, Bot } from 'lucide-react';
import toast from 'react-hot-toast';

export const AlertsPanel: React.FC = () => {
  const { alerts, unreadCount } = useAlerts();
  const { logContact } = useLeadsStore();
  const { openDrawer } = useUIStore();
  const { markAsRead, dismissAlert, markAllAsRead } = useNotificationsStore();
  const [sending, setSending] = React.useState(false);

  const sendToWhatsApp = async () => {
    if (alerts.length === 0) return;
    
    setSending(true);
    const summary = alerts.map(a => `• [${a.severity}] ${a.title}: ${a.message}`).join('\n');
    const message = `*System Alerts Summary*\n\n${summary}\n\nView more: ${window.location.origin}/alerts`;

    try {
      const res = await fetch('/api/send-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      
      if (!res.ok) throw new Error('Failed to send');
      toast.success('Alerts sent to WhatsApp!');
    } catch (error) {
      toast.error('Could not send WhatsApp. Check Twilio config.');
    } finally {
      setSending(false);
    }
  };

  if (alerts.length === 0) {
    return (
      <EmptyState 
        title="No alerts" 
        message="Everything is running smoothly. Your radar is clear!" 
        icon={<Bell size={48} className="text-success" />}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-lg">
          <Bot size={14} className="text-accent" />
          <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">Active Radar: {alerts.length} Pulses</span>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => markAllAsRead(alerts.map(a => a.id))}
              className="text-[10px] font-black uppercase tracking-widest text-text-muted hover:text-success"
            >
              <CheckCheck size={14} className="mr-2" /> Mark all read
            </Button>
          )}
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={sendToWhatsApp}
            disabled={sending || alerts.length === 0}
            className="bg-success/10 text-success hover:bg-success/20 border-success/20 font-black text-[10px] uppercase tracking-widest h-9"
          >
            <Send size={14} className="mr-2" />
            {sending ? 'Sending...' : 'Send WhatsApp Pulse'}
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div 
            key={alert.id} 
            className={`group relative transition-all duration-300 ${alert.isRead ? 'opacity-40 grayscale-[0.8] scale-[0.98]' : ''}`}
          >
            <AlertBanner
              title={alert.title}
              message={alert.message}
              variant={alert.severity === 'CRITICAL' ? 'danger' : alert.severity === 'WARNING' ? 'warning' : 'info'}
              className="h-full py-4 pr-32"
            />
            
            <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all flex items-center space-x-2">
              {alert.leadId && (alert.type === 'STALE' || alert.type === 'OUTREACH') && (
                <Button 
                  size="sm" 
                  variant="outline"
                  className="h-8 border-white/10 hover:bg-white/5 text-[9px] font-bold uppercase"
                  onClick={() => { logContact(alert.leadId!); toast.success('Pulse logged'); }}
                >
                  <History size={12} className="mr-1.5" /> Log Pulse
                </Button>
              )}
              
              <Button 
                size="sm" 
                variant="secondary"
                className="h-8 bg-white/10 hover:bg-white/20 text-[9px] font-bold uppercase"
                onClick={() => alert.leadId && openDrawer(alert.leadId)}
              >
                {alert.actionText}
              </Button>

              <div className="flex items-center gap-1 border-l border-white/10 pl-2 ml-2">
                {!alert.isRead && (
                  <button 
                    onClick={() => markAsRead(alert.id)}
                    className="p-1.5 rounded-lg text-success hover:bg-success/10 transition-colors"
                    title="Mark as Read"
                  >
                    <CheckCircle2 size={16} />
                  </button>
                )}
                <button 
                  onClick={() => dismissAlert(alert.id)}
                  className="p-1.5 rounded-lg text-danger hover:bg-danger/10 transition-colors"
                  title="Delete Alert"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
