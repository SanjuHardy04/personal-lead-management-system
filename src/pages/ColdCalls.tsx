import { useEffect, useState, useMemo, useCallback } from 'react';
import { Plus, Flame } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useColdCallsStore } from '../store/coldCallsStore';
import { useColdCallLeadsStore } from '../store/coldCallLeadsStore';
import { QueueStats } from '../components/coldCalls/QueueStats';
import { TodaysQueue } from '../components/coldCalls/TodaysQueue';
import { StatsCards } from '../components/coldCalls/StatsCards';
import { WeeklyChart } from '../components/coldCalls/WeeklyChart';
import { TargetSettings } from '../components/coldCalls/TargetSettings';
import { LogCallModal } from '../components/coldCalls/LogCallModal';
import { MasteryProgress } from '../components/coldCalls/MasteryProgress';
import { OutcomeChart } from '../components/coldCalls/OutcomeChart';
import { ColdCallLead } from '../types/coldCallLeads';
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
