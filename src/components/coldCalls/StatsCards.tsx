import { useMemo } from 'react';
import { PhoneCall, XCircle, ArrowRight, PhoneOff } from 'lucide-react';
import { useColdCallsStore } from '../../store/coldCallsStore';
import { startOfWeek, parseISO } from 'date-fns';

const outcomes = [
  { key: 'connected', icon: PhoneCall, label: 'Connected', color: 'text-green-500' },
  { key: 'follow_up', icon: ArrowRight, label: 'Follow Up', color: 'text-blue-500' },
  { key: 'no_answer', icon: PhoneOff, label: 'No Answer', color: 'text-orange-500' },
  { key: 'not_interested', icon: XCircle, label: 'Not Interested', color: 'text-red-500' },
] as const;

export const StatsCards = () => {
  const { calls } = useColdCallsStore();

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
  );
};
