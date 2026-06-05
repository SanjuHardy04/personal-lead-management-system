import { useMemo } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { STAGES, PIPELINE_STATUSES, PROJECT_STATUSES } from '../constants/constants';
import { startOfWeek, endOfWeek, isWithinInterval, parseISO, subWeeks, format } from 'date-fns';

export const useAnalytics = () => {
  const { leads } = useLeadsStore();

  const analytics = useMemo(() => {
    // 1. Funnel Data
    const funnelStages = [
      { label: 'Outreach', statuses: ['Outreached', 'Follow-Up 1', 'Follow-Up 2'] },
      { label: 'Interested', statuses: ['Interested'] },
      { label: 'Meeting', statuses: ['Meeting Booked', 'Meeting Done'] },
      { label: 'Proposal', statuses: ['Proposal Sent', 'Negotiating'] },
      { label: 'Contract', statuses: ['Contract Sent'] },
      { label: 'Paid', statuses: ['Paid 50%', 'Full Paid', 'Deal Closed'] },
    ];

    const funnelData = funnelStages.map(stage => ({
      stage: stage.label,
      count: leads.filter(l => stage.statuses.includes(l.status)).length
    }));

    // 2. Conversion Trend (Weekly)
    const now = new Date();
    const trendData = [3, 2, 1, 0].map(weeksAgo => {
      const start = startOfWeek(subWeeks(now, weeksAgo));
      const end = endOfWeek(subWeeks(now, weeksAgo));
      const weekLeads = leads.filter(l => isWithinInterval(parseISO(l.dateAdded), { start, end }));
      const closedLeads = weekLeads.filter(l => ['Paid 50%', 'Full Paid', 'Deal Closed'].includes(l.status));
      const rate = weekLeads.length > 0 ? (closedLeads.length / weekLeads.length) * 100 : 0;
      
      return {
        week: `W${4 - weeksAgo}`,
        rate: parseFloat(rate.toFixed(1))
      };
    });

    // 3. Weekly Outreach Pace
    const weekStart = startOfWeek(now);
    const weekEnd = endOfWeek(now);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const paceData = days.map((day, index) => {
      const dayLeads = leads.filter(l => {
        const date = parseISO(l.dateAdded);
        return isWithinInterval(date, { start: weekStart, end: weekEnd }) && date.getDay() === index;
      });
      return {
        day,
        outreach: dayLeads.length,
        target: 15
      };
    });

    // 4. Efficiency Score
    const totalLeads = leads.length;
    const totalClosed = leads.filter(l => ['Paid 50%', 'Full Paid', 'Deal Closed'].includes(l.status)).length;
    const efficiencyRate = totalLeads > 0 ? (totalClosed / totalLeads) * 100 : 0;
    const score = Math.min(100, Math.round(efficiencyRate * 5)); // Arbitrary multiplier for score
    let grade = 'F';
    if (score >= 90) grade = 'A+';
    else if (score >= 80) grade = 'A';
    else if (score >= 70) grade = 'B';
    else if (score >= 60) grade = 'C';
    else if (score >= 50) grade = 'D';

    // 5. Service Performance
    const services = ['Website', 'Landing Page', 'Website + Landing Page'];
    const servicePerformance = services.map(service => {
      const serviceLeads = leads.filter(l => l.projectType === service);
      const closed = serviceLeads.filter(l => ['Paid 50%', 'Full Paid', 'Deal Closed'].includes(l.status)).length;
      const conv = serviceLeads.length > 0 ? (closed / serviceLeads.length) * 100 : 0;
      const avgDeal = serviceLeads.length > 0 
        ? serviceLeads.reduce((acc, l) => acc + l.dealValue, 0) / serviceLeads.length 
        : 0;
      
      let verdict = 'Low Data';
      if (serviceLeads.length > 10) {
        if (conv > 15) verdict = 'High Demand';
        else if (conv > 8) verdict = 'Steady';
        else verdict = 'Needs Optimization';
      }

      return {
        name: service,
        leads: serviceLeads.length,
        closed,
        conv: `${conv.toFixed(1)}%`,
        deal: `₹${avgDeal.toLocaleString()}`,
        verdict
      };
    });

    return {
      funnelData,
      trendData,
      paceData,
      score,
      grade,
      servicePerformance,
      efficiencyRate
    };
  }, [leads]);

  return analytics;
};
