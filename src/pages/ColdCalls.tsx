import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useColdCallsStore } from '../store/coldCallsStore';
import { TodaysMission } from '../components/coldCalls/TodaysMission';
import { StatsCards } from '../components/coldCalls/StatsCards';
import { CallLog } from '../components/coldCalls/CallLog';
import { WeeklyChart } from '../components/coldCalls/WeeklyChart';
import { TargetSettings } from '../components/coldCalls/TargetSettings';
import { MasteryProgress } from '../components/coldCalls/MasteryProgress';
import { LogCallModal } from '../components/coldCalls/LogCallModal';

export const ColdCalls = () => {
  const { subscribe, unsubscribe, loading } = useColdCallsStore();
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    subscribe();
    return () => unsubscribe();
  }, [subscribe, unsubscribe]);

  if (loading) {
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
        <TodaysMission />
        <MasteryProgress />
        <StatsCards />
        <WeeklyChart />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <CallLog />
          </div>
          <TargetSettings />
        </div>
      </div>

      <LogCallModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </PageWrapper>
  );
};
