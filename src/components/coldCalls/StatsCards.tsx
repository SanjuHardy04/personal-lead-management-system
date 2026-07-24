import { useMemo } from 'react';
import { PhoneCall, XCircle, ArrowRight, PhoneOff, Lightbulb, TrendingDown } from 'lucide-react';
import { useColdCallsStore } from '../../store/coldCallsStore';
import { useRejectionAnalytics } from '../../hooks/useRejectionAnalytics';
import { startOfWeek, parseISO } from 'date-fns';

const outcomes = [
  { key: 'connected', icon: PhoneCall, label: 'Connected', color: 'text-green-500' },
  { key: 'follow_up', icon: ArrowRight, label: 'Follow Up', color: 'text-blue-500' },
  { key: 'no_answer', icon: PhoneOff, label: 'No Answer', color: 'text-orange-500' },
  { key: 'not_interested', icon: XCircle, label: 'Not Interested', color: 'text-red-500' },
] as const;

export const StatsCards = () => {
  const { calls } = useColdCallsStore();
  const { totalRejections, topRejection, topTip, learningRate } = useRejectionAnalytics();

  const weeklyCalls = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    return calls.filter((c) => parseISO(c.timestamp) >= weekStart);
  }, [calls]);

  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    for (const o of outcomes) {
      result[o.key] = weeklyCalls.filter((c) => c.outcome === o.key).length;
    }
    return result;
  }, [weeklyCalls]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {outcomes.map(({ key, icon: Icon, label, color }) => (
          <div key={key} className="rounded-2xl border border-border-subtle bg-bg-card p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-9 w-9 rounded-xl bg-bg-app flex items-center justify-center">
                <Icon size={18} className={color} />
              </div>
              <span className="text-sm font-medium text-text-muted">{label}</span>
            </div>
            <p className="text-2xl font-bold text-text-primary">{counts[key] || 0}</p>
          </div>
        ))}
      </div>

      {totalRejections > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown size={14} className="text-orange-500" />
              <span className="text-xs font-medium text-text-muted">🏆 Top Rejection</span>
            </div>
            <p className="text-sm font-bold text-text-primary">{topRejection?.label || '-'}</p>
            <p className="text-xs text-text-muted mt-1">{topRejection?.percentage}% of all rejections</p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb size={14} className="text-yellow-500" />
              <span className="text-xs font-medium text-text-muted">💡 Smart Tip</span>
            </div>
            <p className="text-xs text-text-primary leading-relaxed">{topTip}</p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb size={14} className="text-accent" />
              <span className="text-xs font-medium text-text-muted">🧠 Learning Score</span>
            </div>
            <div className="flex items-end gap-2">
              <p className="text-2xl font-bold text-text-primary">{learningRate}%</p>
              <span className="text-xs text-text-muted mb-1">of rejections logged</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-bg-app overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${learningRate}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
