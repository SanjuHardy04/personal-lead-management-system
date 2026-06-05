import { useEffect, useCallback } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { formatCurrency } from '../utils/calculations';
import toast from 'react-hot-toast';

export const useEveningReport = () => {
  const { leads } = useLeadsStore();

  const sendEveningReport = useCallback(async (manual = false) => {
    const today = new Date().toISOString().split('T')[0];
    const lastSent = localStorage.getItem('evening_report_sent');

    if (!manual && lastSent === today) return;

    try {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      // 1. Calculate Today's Wins
      const todayLeads = leads.filter(l => {
        const contactDate = new Date(l.lastContact);
        return contactDate >= startOfToday;
      });

      const todayRevenue = todayLeads.reduce((sum, l) => {
         // This is an approximation since we don't have a transaction log yet,
         // but we can look for leads that transitioned to "Paid" recently if we had logs.
         // For now, we'll show "Active Outreach" wins.
         return sum; 
      }, 0);

      const totalPortalViewsToday = leads.reduce((sum, l) => {
        const lastSeen = l.portalLastSeen ? new Date(l.portalLastSeen) : null;
        return (lastSeen && lastSeen >= startOfToday) ? sum + 1 : sum;
      }, 0);

      const currentTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      
      let report = `🏆 *EVENING VICTORY LOG*\n⏰ ${currentTime}\n\n`;
      report += `💪 *TODAY'S MOMENTUM:*\n`;
      report += `• 📣 Leads Contacted: ${todayLeads.length}\n`;
      report += `• 🔥 Portal Engagement: ${totalPortalViewsToday} Active Clients\n\n`;

      if (todayLeads.length > 0) {
        report += `📋 *ACTIVITY SUMMARY:*\n`;
        todayLeads.slice(0, 5).forEach(l => {
          report += `• ${l.clinicName}: ${l.status}\n`;
        });
      }

      report += `\n🌙 *Rest well. Tomorrow we scale.* 💎`;

      const response = await fetch('/api/notify/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: report }),
      });

      if (response.ok) {
        localStorage.setItem('evening_report_sent', today);
        if (manual) toast.success('8 PM Victory Report sent!');
      }
    } catch (error) {
      console.error('Evening report error:', error);
      if (manual) toast.error('Failed to send evening report');
    }
  }, [leads]);

  useEffect(() => {
    let timeoutId: any;
    const scheduleNext = () => {
      const now = new Date();
      const next8PM = new Date();
      next8PM.setHours(20, 0, 0, 0);
      if (now >= next8PM) next8PM.setDate(next8PM.getDate() + 1);
      
      timeoutId = setTimeout(() => {
        sendEveningReport();
        scheduleNext();
      }, next8PM.getTime() - now.getTime());
    };
    scheduleNext();
    return () => clearTimeout(timeoutId);
  }, [sendEveningReport]);

  return { sendEveningReport: () => sendEveningReport(true) };
};
