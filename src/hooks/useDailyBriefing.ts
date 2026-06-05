// FILE: src/hooks/useDailyBriefing.ts
import { useEffect, useCallback } from 'react';
import { useAlerts } from './useAlerts';
import { useLeadsStore } from '../store/leadsStore';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { formatCurrency } from '../utils/calculations';
import toast from 'react-hot-toast';

const FALLBACK_MOTIVATIONS = [
  "Build today, rule tomorrow. 🚀💪",
  "Consistency is the only bridge between goals and accomplishment. 🎯🔥",
  "A masterpiece isn't born; it's meticulously crafted day by day. ⚡🌟",
  "The best way to predict the future is to create it. 💎🏆",
  "Every lead is a life you're about to change. 🤝✨",
];

export const useDailyBriefing = () => {
  const { alerts } = useAlerts();
  const { leads } = useLeadsStore();

  const sendBriefing = useCallback(async (manual = false) => {
    const today = new Date().toISOString().split('T')[0];
    const lastSent = localStorage.getItem('daily_briefing_sent');

    if (!manual && lastSent === today) return;

    try {
      // 1. Stats Calculation
      const activeLeads = leads.filter(l => !l.archived);
      const totalRevenue = activeLeads.reduce((sum, l) => sum + (l.revenue || 0), 0);
      const totalDealValue = activeLeads.reduce((sum, l) => sum + (l.dealValue || 0), 0);
      const pendingBalance = totalDealValue - totalRevenue;
      const totalPortalViews = activeLeads.reduce((sum, l) => sum + (l.portalTotalViews || 0), 0);
      
      // 2. AI Motivation
      let motivation = FALLBACK_MOTIVATIONS[new Date().getDay() % FALLBACK_MOTIVATIONS.length];
      const apiKey = import.meta.env.VITE_GEMINI_API;
      if (apiKey) {
        try {
          const genAI = new GoogleGenerativeAI(apiKey);
          const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
          const result = await model.generateContent(
            "Generate a world-class, premium, 1-line business motivation for a visionary strategist. Focus on scaling, masterpiece creation, or leadership. No cheesy quotes. Use 2 elegant emojis. Max 120 chars."
          );
          motivation = result.response.text().trim().replace(/"/g, '');
        } catch (e) {
          console.warn('Gemini failed:', e);
        }
      }

      // 3. Action Items
      const criticals = alerts.filter(a => a.severity === 'CRITICAL');
      const warnings = alerts.filter(a => a.severity === 'WARNING');

      const currentTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      let briefing = `🏰 *MASTERPIECE STRATEGIST REPORT*\n⏰ Generated: ${currentTime}\n\n`;
      briefing += `🌟 *VIRTUAL MENTOR:*\n"${motivation}"\n\n`;
      
      briefing += `📊 *PIPELINE VITALS:*\n`;
      briefing += `• 💰 Revenue Confirmed: ${formatCurrency(totalRevenue)}\n`;
      briefing += `• 💸 Collection Target: ${formatCurrency(pendingBalance)}\n`;
      briefing += `• 👀 Engagement: ${totalPortalViews} Portal Views\n\n`;

      briefing += `📋 *PRIORITY ACTION ITEMS:*\n`;
      if (criticals.length > 0) {
        criticals.slice(0, 5).forEach(a => briefing += `🚨 [ ] ${a.title}\n`);
      } else if (warnings.length > 0) {
        warnings.slice(0, 3).forEach(a => briefing += `⚠️ [ ] ${a.title}\n`);
      } else {
        briefing += `✅ All systems clear. Focus on scaling. 🚀\n`;
      }

      briefing += `\n🏰 *Scale your Kingdom.* 💎`;

      const response = await fetch('/api/notify/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: briefing }),
      });

      if (response.ok) {
        localStorage.setItem('daily_briefing_sent', today);
        if (manual) toast.success('9 AM Briefing sent!');
      }
    } catch (error) {
      console.error('Briefing error:', error);
      if (manual) toast.error('Failed to send briefing');
    }
  }, [alerts, leads]);

  useEffect(() => {
    let timeoutId: any;
    const scheduleNext = () => {
      const now = new Date();
      const next9AM = new Date();
      next9AM.setHours(9, 0, 0, 0);
      if (now >= next9AM) next9AM.setDate(next9AM.getDate() + 1);
      
      timeoutId = setTimeout(() => {
        sendBriefing();
        scheduleNext();
      }, next9AM.getTime() - now.getTime());
    };
    scheduleNext();
    return () => clearTimeout(timeoutId);
  }, [sendBriefing]);

  return { sendBriefing: () => sendBriefing(true) };
};
