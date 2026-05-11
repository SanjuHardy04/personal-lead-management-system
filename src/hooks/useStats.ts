// FILE: src/hooks/useStats.ts
import { useMemo } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { useSettingsStore } from '../store/settingsStore';
import { startOfMonth, endOfMonth, isWithinInterval, parseISO, subMonths, format } from 'date-fns';
import { PIPELINE_STATUSES } from '../constants/constants';

export const useStats = () => {
  const { leads } = useLeadsStore();
  const { owner } = useSettingsStore();

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const prevMonthStart = startOfMonth(subMonths(now, 1));
    const prevMonthEnd = endOfMonth(subMonths(now, 1));

    const currentMonthLeads = leads.filter(l => isWithinInterval(parseISO(l.dateAdded), { start: monthStart, end: monthEnd }));
    const prevMonthLeads = leads.filter(l => isWithinInterval(parseISO(l.dateAdded), { start: prevMonthStart, end: prevMonthEnd }));

    const currentMonthRevenue = currentMonthLeads.reduce((acc, l) => acc + l.revenue, 0);
    const prevMonthRevenue = prevMonthLeads.reduce((acc, l) => acc + l.revenue, 0);

    // 6 Month History
    const last6Months = [5, 4, 3, 2, 1, 0].map(monthsAgo => {
      const date = subMonths(now, monthsAgo);
      const start = startOfMonth(date);
      const end = endOfMonth(date);
      const monthLeads = leads.filter(l => isWithinInterval(parseISO(l.dateAdded), { start, end }));
      const revenue = monthLeads.reduce((acc, l) => acc + l.revenue, 0);
      const deposits = monthLeads.reduce((acc, l) => acc + (l.status === 'Paid 50%' ? l.revenue : 0), 0);

      return {
        month: format(date, 'MMM'),
        revenue,
        deposits
      };
    });

    const activePipelineValue = leads
      .filter(l => !l.archived && PIPELINE_STATUSES.includes(l.status))
      .reduce((acc, l) => acc + l.dealValue, 0);

    const pendingRevenue = leads
      .filter(l => !l.archived && !['Deal Closed', 'Full Paid', 'Not Interested', 'Dead'].includes(l.status))
      .reduce((acc, l) => acc + (l.dealValue - l.revenue), 0);

    const monthlyClients = leads.filter(l =>
      !l.archived &&
      ['Paid 50%', 'Full Paid', 'Deal Closed'].includes(l.status) &&
      isWithinInterval(parseISO(l.dateAdded), { start: monthStart, end: monthEnd })
    ).length;

    const revenueTrend = prevMonthRevenue === 0
      ? (currentMonthRevenue > 0 ? 100 : 0)
      : ((currentMonthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100;

    const outreachToday = leads.filter(l => {
      const date = parseISO(l.dateAdded);
      const today = new Date();
      return date.getDate() === today.getDate() &&
             date.getMonth() === today.getMonth() &&
             date.getFullYear() === today.getFullYear();
    }).length;

    return {
      currentMonthRevenue,
      prevMonthRevenue,
      activePipelineValue,
      pendingRevenue,
      monthlyClients,
      clientTarget: owner.monthlyClientTarget,
      dailyOutreachTarget: owner.dailyOutreachTarget,
      revenueTrend,
      outreachToday,
      last6Months,
    };
  }, [leads, owner]);

  return stats;
};
