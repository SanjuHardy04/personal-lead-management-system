import { useMemo } from 'react';
import { ListChecks, Users, Target } from 'lucide-react';
import { useColdCallLeadsStore } from '../../store/coldCallLeadsStore';
import { useColdCallsStore } from '../../store/coldCallsStore';

export const QueueStats = () => {
  const { dailyQueue, getTodayCompletedCount, getPendingLeadsCount } = useColdCallLeadsStore();
  const { calls } = useColdCallsStore();

  const completed = getTodayCompletedCount();
  const remaining = getPendingLeadsCount();
  const totalMinutes = useMemo(
    () => calls.reduce((s, c) => s + (c.duration || 0), 0),
    [calls]
  );

  const statClass = "rounded-2xl border border-border-subtle bg-bg-card p-4 flex items-center gap-4";
  const labelClass = "text-xs text-text-muted";
  const valueClass = "text-xl font-bold text-text-primary";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className={statClass}>
        <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
          <ListChecks className="text-accent" size={20} />
        </div>
        <div>
          <p className={labelClass}>Today's Queue</p>
          <p className={valueClass}>{completed} / {dailyQueue.length}</p>
        </div>
      </div>
      <div className={statClass}>
        <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
          <Users className="text-blue-500" size={20} />
        </div>
        <div>
          <p className={labelClass}>Remaining Leads</p>
          <p className={valueClass}>{remaining}</p>
        </div>
      </div>
      <div className={statClass}>
        <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0">
          <Target className="text-green-500" size={20} />
        </div>
        <div>
          <p className={labelClass}>Total Call Hours</p>
          <p className={valueClass}>{(totalMinutes / 60).toFixed(1)} / 10,000</p>
        </div>
      </div>
    </div>
  );
};
