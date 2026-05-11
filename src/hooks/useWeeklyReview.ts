import { useEffect, useCallback } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { formatCurrency } from '../utils/calculations';
import toast from 'react-hot-toast';

export const useWeeklyReview = () => {
  const { leads } = useLeadsStore();

  const sendWeeklyReview = useCallback(async (manual = false) => {
    const today = new Date();
    const isSunday = today.getDay() === 0;
    const weekYear = `${today.getFullYear()}-W${Math.ceil(today.getDate() / 7)}`;
    const lastSent = localStorage.getItem('weekly_review_sent');

    if (!manual && (!isSunday || lastSent === weekYear)) return;

    try {
      // 1. Calculate Weekly Stats
      const totalRevenue = leads.reduce((sum, l) => sum + (l.revenue || 0), 0);
      const totalPotential = leads.reduce((sum, l) => sum + (l.dealValue || 0), 0);
      const activeLeads = leads.filter(l => !l.archived);
      
      // Top 3 Hot Leads
      const priorityLeads = [...activeLeads]
        .sort((a, b) => b.priority - a.priority)
        .slice(0, 3);

      const currentTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      
      let review = `👑 *WEEKLY EMPIRE REVIEW*\n⏰ Sunday, ${currentTime}\n\n`;
      
      review += `📈 *GROWTH METRICS:*\n`;
      review += `• 💰 Total Confirmed Revenue: ${formatCurrency(totalRevenue)}\n`;
      review += `• 💎 Pipeline Portfolio: ${formatCurrency(totalPotential)}\n`;
      review += `• 🤝 Active Relationships: ${activeLeads.length}\n\n`;

      review += `🎯 *TOP 3 FOCUS NEXT WEEK:*\n`;
      priorityLeads.forEach((l, i) => {
        review += `${i + 1}. *${l.clinicName}* (Priority Score: ${l.priority})\n   → Next Action: ${l.nextAction || 'Push for decision'}\n`;
      });

      review += `\n🏰 *Scale the Kingdom.* 💎`;

      const response = await fetch('/api/notify/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: review }),
      });

      if (response.ok) {
        localStorage.setItem('weekly_review_sent', weekYear);
        if (manual) toast.success('Weekly Review sent!');
      }
    } catch (error) {
      console.error('Weekly review error:', error);
      if (manual) toast.error('Failed to send weekly review');
    }
  }, [leads]);

  useEffect(() => {
    let timeoutId: any;
    const scheduleNext = () => {
      const now = new Date();
      const nextSunday10AM = new Date();
      // Set to 10 AM
      nextSunday10AM.setHours(10, 0, 0, 0);
      // Move to next Sunday if today is past 10 AM or not Sunday
      const daysUntilSunday = (7 - now.getDay()) % 7;
      if (daysUntilSunday === 0 && now.getHours() >= 10) {
        nextSunday10AM.setDate(now.getDate() + 7);
      } else {
        nextSunday10AM.setDate(now.getDate() + daysUntilSunday);
      }
      
      timeoutId = setTimeout(() => {
        sendWeeklyReview();
        scheduleNext();
      }, nextSunday10AM.getTime() - now.getTime());
    };
    scheduleNext();
    return () => clearTimeout(timeoutId);
  }, [sendWeeklyReview]);

  return { sendWeeklyReview: () => sendWeeklyReview(true) };
};
