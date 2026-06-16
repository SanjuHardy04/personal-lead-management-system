import { useMemo } from 'react';
import { startOfWeek, addDays, format, parseISO } from 'date-fns';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useColdCallsStore } from '../../store/coldCallsStore';
import { CallOutcome } from '../../types/coldCalls';

const palette: Record<CallOutcome, string> = {
  connected: '#22c55e',
  voicemail: '#eab308',
  no_answer: '#f97316',
  follow_up: '#3b82f6',
  not_interested: '#ef4444',
};

const outcomeLabels: Record<CallOutcome, string> = {
  connected: 'Connected',
  voicemail: 'Voicemail',
  no_answer: 'No Answer',
  follow_up: 'Follow Up',
  not_interested: 'Not Interested',
};

export const WeeklyChart = () => {
  const { calls } = useColdCallsStore();

  const data = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(weekStart, i);
      const key = format(date, 'yyyy-MM-dd');
      const dayCalls = calls.filter((c) => {
        const ct = format(parseISO(c.timestamp), 'yyyy-MM-dd');
        return ct === key;
      });
      const outcomes: Record<string, number> = {};
      for (const c of dayCalls) {
        outcomes[c.outcome] = (outcomes[c.outcome] || 0) + 1;
      }
      return {
        day: format(date, 'EEE'),
        ...outcomes,
      };
    });
    return days;
  }, [calls]);

  const outcomes = ['connected', 'voicemail', 'no_answer', 'follow_up', 'not_interested'] as CallOutcome[];

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
      <h3 className="text-lg font-bold text-text-primary mb-4">Weekly Overview</h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <XAxis dataKey="day" tick={{ fill: '#8b8fa3', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: '#1a1d2e',
              border: '1px solid #2a2d3e',
              borderRadius: 12,
              fontSize: 12,
            }}
          />
          {outcomes.map((o) => (
            <Bar key={o} dataKey={o} stackId="a" fill={palette[o]} radius={[2, 2, 0, 0]} name={outcomeLabels[o]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
