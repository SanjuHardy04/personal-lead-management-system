import { useState, useEffect } from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { useLeadsStore } from '../../store/leadsStore';
import { useMilestoneTracker } from '../../hooks/useMilestoneTracker';
import { IndianRupee, Clock } from 'lucide-react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calcTimeLeft(deadline: string): TimeLeft | null {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

function formatLakh(n: number): string {
  if (n >= 10000000) return (n / 10000000).toFixed(1) + ' Cr';
  if (n >= 100000) return (n / 100000).toFixed(1) + ' Lakh';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
}

export const GoalCountdownBar = () => {
  const { owner } = useSettingsStore();
  const { leads } = useLeadsStore();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  const { revenueGoal, revenueGoalDeadline } = owner;

  const totalRevenue = leads.reduce((sum, l) => sum + (l.revenue || 0), 0);

  useMilestoneTracker(totalRevenue, revenueGoal);

  useEffect(() => {
    if (!revenueGoalDeadline) return;
    setTimeLeft(calcTimeLeft(revenueGoalDeadline));
    const id = setInterval(() => {
      setTimeLeft(calcTimeLeft(revenueGoalDeadline));
    }, 1000);
    return () => clearInterval(id);
  }, [revenueGoalDeadline]);

  const progress = revenueGoal > 0 ? Math.min(totalRevenue / revenueGoal, 1) : 0;
  const percent = Math.round(progress * 100);

  const pad = (n: number) => String(n).padStart(2, '0');

  if (!revenueGoal || !revenueGoalDeadline) return null;

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-4 mb-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-green-500/10 flex items-center justify-center">
            <IndianRupee className="text-green-500" size={18} />
          </div>
          <div>
            <p className="text-xs text-text-muted">Revenue Goal</p>
            <p className="text-sm font-bold text-text-primary">
              ₹{formatLakh(totalRevenue)} / ₹{formatLakh(revenueGoal)}
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="h-2.5 rounded-full bg-bg-app overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <Clock className="text-orange-500" size={18} />
          </div>
          {timeLeft ? (
            <div className="text-right">
              <p className="text-xs text-text-muted">Time Remaining</p>
              <p className="text-sm font-bold text-text-primary tabular-nums">
                {timeLeft.days}d {pad(timeLeft.hours)}h {pad(timeLeft.minutes)}m {pad(timeLeft.seconds)}s
              </p>
            </div>
          ) : (
            <div className="text-right">
              <p className="text-xs text-text-muted">Time Remaining</p>
              <p className="text-sm font-bold text-red-400">Deadline Passed</p>
            </div>
          )}
        </div>


      </div>
    </div>
  );
};
