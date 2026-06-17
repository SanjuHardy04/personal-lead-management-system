import { useState, useMemo } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfDay,
  addDays,
  subMonths,
  format,
  parseISO,
  getDaysInMonth,
} from 'date-fns';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import { useColdCallsStore } from '../../store/coldCallsStore';

type Tab = 'monthly' | '6month';

export const WeeklyChart = () => {
  const { calls, targets } = useColdCallsStore();
  const [tab, setTab] = useState<Tab>('monthly');

  const monthlyData = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const daysInMonth = getDaysInMonth(now);

    return Array.from({ length: daysInMonth }, (_, i) => {
      const date = addDays(monthStart, i);
      const key = format(date, 'yyyy-MM-dd');
      const count = calls.filter(
        (c) => format(parseISO(c.timestamp), 'yyyy-MM-dd') === key
      ).length;
      return {
        day: format(date, 'd'),
        calls: count,
        target: targets.daily,
      };
    });
  }, [calls, targets.daily]);

  const sixMonthData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(now, 5 - i);
      const key = format(month, 'yyyy-MM');
      const count = calls.filter(
        (c) => format(parseISO(c.timestamp), 'yyyy-MM') === key
      ).length;
      return {
        day: format(month, 'MMM'),
        calls: count,
        target: targets.monthly,
      };
    });
  }, [calls, targets.monthly]);

  const data = tab === 'monthly' ? monthlyData : sixMonthData;

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-text-primary">Call Trends</h3>
        <div className="flex rounded-lg border border-border-subtle overflow-hidden">
          <button
            onClick={() => setTab('monthly')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'monthly'
                ? 'bg-accent text-white'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setTab('6month')}
            className={`px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === '6month'
                ? 'bg-accent text-white'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            6-Month
          </button>
        </div>
      </div>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(255,255,255,0.05)"
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 10 }}
              interval={tab === 'monthly' ? 4 : 0}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 10 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1d27',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
              }}
            />
            <Line
              type="monotone"
              dataKey="calls"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
              name="Calls"
            />
            <Line
              type="monotone"
              dataKey="target"
              stroke="#64748b"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={false}
              name="Target"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
