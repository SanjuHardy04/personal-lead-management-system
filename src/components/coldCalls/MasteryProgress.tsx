import { useMemo } from 'react';
import { Target } from 'lucide-react';
import { useColdCallsStore } from '../../store/coldCallsStore';

const GOAL_HOURS = 10_000;

export const MasteryProgress = () => {
  const { calls } = useColdCallsStore();

  const totalMinutes = useMemo(
    () => calls.reduce((sum, c) => sum + (c.duration || 0), 0),
    [calls]
  );

  const totalHours = totalMinutes / 60;
  const progress = Math.min(totalHours / GOAL_HOURS, 1);
  const hoursLeft = Math.max(GOAL_HOURS - totalHours, 0);

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-text-muted">10,000 Hours Mastery</p>
          <h3 className="text-2xl font-bold text-text-primary mt-1">
            {(totalHours).toFixed(1)} / {GOAL_HOURS.toLocaleString()} hrs
          </h3>
          <p className="text-xs text-text-muted mt-1">
            {totalMinutes} minutes total recorded
          </p>
        </div>
        <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center">
          <Target className="text-accent" size={24} />
        </div>
      </div>
      <div className="h-3 rounded-full bg-bg-hover overflow-hidden">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <p className="text-xs text-text-muted mt-2">
        {hoursLeft <= 0
          ? '🎉 10,000 hours achieved! True mastery level.'
          : `${hoursLeft.toFixed(0)} hours to reach mastery level`}
      </p>
    </div>
  );
};
