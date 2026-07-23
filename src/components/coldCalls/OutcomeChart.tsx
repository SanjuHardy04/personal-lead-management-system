import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ColdCall } from '../../types/coldCalls';
import { useMemo } from 'react';

interface Props {
  calls: ColdCall[];
}

interface Slot {
  name: string;
  value: number;
  color: string;
}

const PIE_COLORS: Record<string, string> = {
  connected: '#22c55e',
  no_answer: '#f97316',
  follow_up: '#3b82f6',
  not_interested: '#ef4444',
};

const OUTCOME_LABELS: Record<string, string> = {
  connected: 'Connected',
  no_answer: 'No Answer',
  follow_up: 'Follow Up',
  not_interested: 'Not Interested',
};

export const OutcomeChart = ({ calls }: Props) => {
  const data: Slot[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of calls) {
      map.set(c.outcome, (map.get(c.outcome) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([key, value]) => ({
        name: OUTCOME_LABELS[key] || key,
        value,
        color: PIE_COLORS[key] || '#888',
      }));
  }, [calls]);

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
      <h3 className="text-sm font-semibold text-text-primary mb-3">Outcome Distribution</h3>
      {total === 0 ? (
        <div className="flex items-center justify-center min-h-[180px] text-xs text-text-muted">
          No calls recorded yet
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="w-36 h-36 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={32}
                  outerRadius={52}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1e1e2e',
                    border: '1px solid #2a2a3e',
                    borderRadius: 8,
                    fontSize: 12,
                    color: '#cdd6f4',
                  }}
                  formatter={(val: number) => [`${val} (${((val / total) * 100).toFixed(0)}%)`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col gap-1.5 min-w-0">
            {data.map((slot) => (
              <div key={slot.name} className="flex items-center gap-2 text-xs">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: slot.color }}
                />
                <span className="text-text-muted truncate">{slot.name}</span>
                <span className="text-text-primary font-medium tabular-nums ml-auto">
                  {slot.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
