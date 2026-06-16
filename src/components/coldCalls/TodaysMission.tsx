import { useMemo } from 'react';
import { Phone, CheckCircle2 } from 'lucide-react';
import { useColdCallsStore } from '../../store/coldCallsStore';
import { startOfDay, endOfDay, parseISO } from 'date-fns';

export const TodaysMission = () => {
  const { calls, targets } = useColdCallsStore();

  const todayCount = useMemo(() => {
    const now = new Date();
    const start = startOfDay(now);
    const end = endOfDay(now);
    return calls.filter((c) => {
      const t = parseISO(c.timestamp);
      return t >= start && t <= end;
    }).length;
  }, [calls]);

  const progress = targets.daily > 0 ? Math.min(todayCount / targets.daily, 1) : 0;
  const remaining = Math.max(targets.daily - todayCount, 0);

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-text-muted">Today's Mission</p>
          <h3 className="text-2xl font-bold text-text-primary mt-1">
            {todayCount} / {targets.daily} calls
          </h3>
        </div>
        <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center">
          {remaining === 0 ? (
            <CheckCircle2 className="text-accent" size={24} />
          ) : (
            <Phone className="text-accent" size={24} />
          )}
        </div>
      </div>
      <div className="h-2 rounded-full bg-bg-hover overflow-hidden">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <p className="text-xs text-text-muted mt-2">
        {remaining === 0 ? 'Daily target achieved!' : `${remaining} more to go`}
      </p>
    </div>
  );
};
