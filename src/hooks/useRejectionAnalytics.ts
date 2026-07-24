import { useMemo } from 'react';
import { useColdCallsStore } from '../store/coldCallsStore';
import { ColdCall, RejectionType, REJECTION_LABELS, REJECTION_LESSONS } from '../types/coldCalls';
import { startOfWeek, startOfMonth, parseISO, isAfter } from 'date-fns';

export interface RejectionStat {
  type: RejectionType;
  label: string;
  count: number;
  percentage: number;
}

export interface RejectionTrend {
  week: string;
  totalRejections: number;
  breakdown: Record<string, number>;
}

export function useRejectionAnalytics() {
  const { calls } = useColdCallsStore();

  const rejectionCalls = useMemo(() => {
    return calls.filter((c) => c.outcome === 'not_interested' && c.rejectionData);
  }, [calls]);

  const totalCalls = calls.length;
  const totalRejections = rejectionCalls.length;
  const rejectionRate = totalCalls > 0 ? Math.round((totalRejections / totalCalls) * 100) : 0;

  const rejectionBreakdown: RejectionStat[] = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of rejectionCalls) {
      const key = c.rejectionData!.reasonType;
      counts[key] = (counts[key] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([type, count]) => ({
        type: type as RejectionType,
        label: REJECTION_LABELS[type as RejectionType] || type,
        count,
        percentage: totalRejections > 0 ? Math.round((count / totalRejections) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [rejectionCalls, totalRejections]);

  const topRejection = rejectionBreakdown[0] || null;

  const weeklyTrend: RejectionTrend[] = useMemo(() => {
    const weeks: Record<string, { total: number; breakdown: Record<string, number> }> = {};
    const sorted = [...rejectionCalls].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    for (const c of sorted) {
      const date = parseISO(c.timestamp);
      const weekStart = startOfWeek(date, { weekStartsOn: 1 });
      const key = weekStart.toISOString().slice(0, 10);
      if (!weeks[key]) weeks[key] = { total: 0, breakdown: {} };
      weeks[key].total++;
      const t = c.rejectionData!.reasonType;
      weeks[key].breakdown[t] = (weeks[key].breakdown[t] || 0) + 1;
    }
    return Object.entries(weeks).map(([week, data]) => ({
      week,
      totalRejections: data.total,
      breakdown: data.breakdown,
    }));
  }, [rejectionCalls]);

  const learningRate = useMemo(() => {
    const notInterestedCalls = calls.filter((c) => c.outcome === 'not_interested');
    const withReasons = notInterestedCalls.filter((c) => c.rejectionData);
    return notInterestedCalls.length > 0
      ? Math.round((withReasons.length / notInterestedCalls.length) * 100)
      : 100;
  }, [calls]);

  const topTip = topRejection ? REJECTION_LESSONS[topRejection.type] : 'Log a rejection to get a custom tip.';

  const customRejections = useMemo(() => {
    return rejectionCalls.filter((c) => c.rejectionData?.reasonType === 'custom');
  }, [rejectionCalls]);

  return {
    totalRejections,
    rejectionRate,
    rejectionBreakdown,
    topRejection,
    topTip,
    weeklyTrend,
    learningRate,
    customRejections,
  };
}
