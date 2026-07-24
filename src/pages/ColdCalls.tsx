import { useEffect, useState, useMemo, useCallback } from 'react';
import { Plus, Flame, Lightbulb, XCircle, TrendingDown } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useColdCallsStore } from '../store/coldCallsStore';
import { useColdCallLeadsStore } from '../store/coldCallLeadsStore';
import { useRejectionAnalytics } from '../hooks/useRejectionAnalytics';
import { QueueStats } from '../components/coldCalls/QueueStats';
import { TodaysQueue } from '../components/coldCalls/TodaysQueue';
import { StatsCards } from '../components/coldCalls/StatsCards';
import { WeeklyChart } from '../components/coldCalls/WeeklyChart';
import { TargetSettings } from '../components/coldCalls/TargetSettings';
import { LogCallModal } from '../components/coldCalls/LogCallModal';
import { MasteryProgress } from '../components/coldCalls/MasteryProgress';
import { OutcomeChart } from '../components/coldCalls/OutcomeChart';
import { ColdCallLead } from '../types/coldCallLeads';
import { REJECTION_LABELS, REJECTION_LESSONS } from '../types/coldCalls';
import { startOfDay, parseISO } from 'date-fns';

export const ColdCalls = () => {
  const { loading: callsLoading, calls, targets, subscribe: subCalls, unsubscribe: unsubCalls } = useColdCallsStore();
  const { leads, subscribe: subLeads, unsubscribe_all: unsubLeads, loading: leadsLoading } = useColdCallLeadsStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [callLead, setCallLead] = useState<ColdCallLead | null>(null);

  useEffect(() => {
    subLeads();
    subCalls();
    return () => {
      unsubLeads();
      unsubCalls();
    };
  }, [subLeads, unsubLeads, subCalls, unsubCalls]);

  const streak = useMemo(() => {
    let days = 0;
    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const day = new Date(now);
      day.setDate(day.getDate() - i);
      const dayStart = startOfDay(day);
      const dayEnd = startOfDay(new Date(day.getTime() + 86400000));
      const count = leads.filter((l) => {
        if (!l.lastCall) return false;
        if (l.status !== 'called' && l.status !== 'dead') return false;
        const t = parseISO(l.lastCall);
        return t >= dayStart && t < dayEnd;
      }).length;
      if (count >= targets.daily) {
        days++;
      } else {
        break;
      }
    }
    return days;
  }, [leads, targets.daily]);

  const handleCallLead = useCallback((lead: ColdCallLead) => {
    setCallLead(lead);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setCallLead(null);
  }, []);

  if (callsLoading || leadsLoading) {
    return (
      <PageWrapper title="Cold Calls">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Cold Calls">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-text-muted">Track your daily cold calling progress</p>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 transition-colors"
        >
          <Plus size={16} />
          Log Call
        </button>
      </div>

      <div className="space-y-6">
        <TargetSettings />

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-3">
            <QueueStats />
          </div>
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
              <Flame className="text-orange-500" size={20} />
            </div>
            <div>
              <p className="text-xs text-text-muted">Streak</p>
              <p className="text-xl font-bold text-text-primary">
                {streak} <span className="text-xs font-normal text-text-muted">days</span>
              </p>
            </div>
          </div>
        </div>

        <TodaysQueue onCallLead={handleCallLead} />
        <StatsCards />
        <MasteryProgress />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <OutcomeChart calls={calls} />
          <WeeklyChart />
        </div>

        <RejectionInsights />
      </div>

      <LogCallModal
        open={modalOpen}
        onClose={handleCloseModal}
        leadId={callLead?.id}
        leadName={callLead?.name}
        leadPhone={callLead?.phone}
      />
    </PageWrapper>
  );
};

function RejectionInsights() {
  const { rejectionBreakdown, topRejection, topTip, weeklyTrend, learningRate } = useRejectionAnalytics();
  const { calls } = useColdCallsStore();

  const notInterestedCount = calls.filter((c) => c.outcome === 'not_interested').length;
  if (notInterestedCount === 0) return null;

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb size={16} className="text-yellow-500" />
        <h3 className="text-sm font-bold text-text-primary">🧠 Rejection Intelligence</h3>
        <span className="text-[10px] text-text-muted ml-auto">
          {notInterestedCount} total · {Math.round((rejectionBreakdown.reduce((s, r) => s + r.count, 0) / Math.max(notInterestedCount, 1)) * 100)}% analyzed
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium text-text-muted mb-3">Rejection Breakdown</p>
          <div className="space-y-2">
            {rejectionBreakdown.length === 0 && (
              <p className="text-xs text-text-muted">Log rejection reasons to see breakdown</p>
            )}
            {rejectionBreakdown.map((r) => (
              <div key={r.type} className="flex items-center gap-3">
                <span className="text-xs text-text-muted w-24 truncate shrink-0">{r.label}</span>
                <div className="flex-1 h-2 rounded-full bg-bg-app overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent transition-all"
                    style={{ width: `${r.percentage}%` }}
                  />
                </div>
                <span className="text-xs text-text-primary font-medium tabular-nums w-10 text-right">
                  {r.count}
                </span>
                <span className="text-[10px] text-text-muted w-8 text-right">
                  {r.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {topRejection && (
            <div className="rounded-xl border border-border-subtle bg-bg-app p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <TrendingDown size={12} className="text-orange-500" />
                <span className="text-[11px] font-semibold text-text-primary">🏆 #1 Rejection: {topRejection.label}</span>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">{REJECTION_LESSONS[topRejection.type]}</p>
            </div>
          )}
          <div className="rounded-xl border border-border-subtle bg-bg-app p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Lightbulb size={12} className="text-yellow-500" />
              <span className="text-[11px] font-semibold text-text-primary">💡 Fix This Today</span>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">{topTip}</p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-text-muted">
            <span>🧠 Learning: {learningRate}%</span>
            <div className="flex-1 h-1 rounded-full bg-bg-app overflow-hidden max-w-[80px]">
              <div className="h-full rounded-full bg-accent" style={{ width: `${learningRate}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
