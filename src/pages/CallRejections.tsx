import { PageWrapper } from '../components/layout/PageWrapper';
import { useRejectionAnalytics } from '../hooks/useRejectionAnalytics';
import { Card } from '../components/ui/Card';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import {
  XCircle, Lightbulb, TrendingDown, BarChart2, List,
} from 'lucide-react';
import { REJECTION_LABELS, REJECTION_SCRIPTS } from '../types/coldCalls';
import { useColdCallsStore } from '../store/coldCallsStore';

const PIE_COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#8b5cf6'];

export const CallRejections = () => {
  const { calls } = useColdCallsStore();
  const { rejectionBreakdown, totalRejections, rejectionRate, topTip, weeklyTrend, learningRate } = useRejectionAnalytics();

  const totalCalls = calls.length;
  const notInterestedCalls = calls.filter((c) => c.outcome === 'not_interested');

  const pieData = rejectionBreakdown.map((r) => ({
    name: REJECTION_LABELS[r.type] || r.type,
    value: r.count,
  }));

  const trendData = weeklyTrend.map((w) => ({
    week: w.week.slice(5),
    total: w.totalRejections,
  }));

  return (
    <PageWrapper title="Call Rejections">
      <p className="text-sm text-text-muted mb-6">
        Every "No" is raw data. Track why prospects reject you and sharpen your pitch.
      </p>

      {totalRejections === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 text-center">
          <XCircle size={48} className="text-text-muted/20 mb-4" />
          <p className="text-base font-semibold text-text-muted">No rejection data yet</p>
          <p className="text-sm text-text-muted/60 mt-2 max-w-md">
            When you log a cold call as <strong>"Not Interested"</strong> and pick a rejection reason,
            your data appears here. Every "No" teaches you something.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs text-text-muted/50">
            <span className="px-3 py-1.5 rounded-lg bg-bg-surface">🏠 Don't need website</span>
            <span className="px-3 py-1.5 rounded-lg bg-bg-surface">💰 No budget</span>
            <span className="px-3 py-1.5 rounded-lg bg-bg-surface">📧 Send me an email</span>
            <span className="px-3 py-1.5 rounded-lg bg-bg-surface">🚫 Don't call again</span>
            <span className="px-3 py-1.5 rounded-lg bg-bg-surface">✏️ Custom</span>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
              <p className="text-xs text-text-muted mb-1">Total Rejections</p>
              <p className="text-2xl font-bold text-text-primary">{totalRejections}</p>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
              <p className="text-xs text-text-muted mb-1">Rejection Rate</p>
              <p className="text-2xl font-bold text-red-500">{rejectionRate}%</p>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
              <p className="text-xs text-text-muted mb-1">Total Calls</p>
              <p className="text-2xl font-bold text-text-primary">{totalCalls}</p>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
              <p className="text-xs text-text-muted mb-1">Learning Score</p>
              <div className="flex items-end gap-2">
                <p className="text-2xl font-bold text-accent">{learningRate}%</p>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-bg-app overflow-hidden">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${learningRate}%` }} />
              </div>
            </div>
          </div>

          {/* Pie + Action Plan */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="space-y-4">
              <h3 className="font-bold text-text-primary flex items-center gap-2 text-sm">
                <TrendingDown size={16} className="text-orange-500" />
                Rejection Breakdown
              </h3>
              {pieData.length > 0 && (
                <div className="flex items-center gap-6">
                  <div className="w-40 h-40 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%" cy="50%"
                          innerRadius={36} outerRadius={56}
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {pieData.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: '#1e1e2e', border: '1px solid #2a2a3e',
                            borderRadius: 8, fontSize: 12, color: '#cdd6f4',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {rejectionBreakdown.map((r, i) => (
                      <div key={r.type} className="flex items-center gap-2 text-xs">
                        <span className="inline-block w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span className="text-text-muted">{r.label}</span>
                        <span className="text-text-primary font-medium tabular-nums">{r.count} ({r.percentage}%)</span>
                      </div>
                    ))}
                    <div className="mt-2 pt-2 border-t border-border-subtle text-[11px] text-text-muted">
                      {totalRejections} rejections · {rejectionRate}% rate
                    </div>
                  </div>
                </div>
              )}
            </Card>

            <Card className="space-y-4">
              <h3 className="font-bold text-text-primary flex items-center gap-2 text-sm">
                <Lightbulb size={16} className="text-yellow-500" />
                Action Plan
              </h3>
              <div className="space-y-3">
                <div className="rounded-xl bg-bg-app p-3 border border-border-subtle">
                  <p className="text-[11px] font-semibold text-text-muted mb-1">Top Lesson</p>
                  <p className="text-xs text-text-primary leading-relaxed">{topTip}</p>
                </div>
                <div className="rounded-xl bg-bg-app p-3 border border-border-subtle">
                  <p className="text-[11px] font-semibold text-text-muted mb-1">Script to Use</p>
                  <p className="text-xs text-text-primary leading-relaxed">
                    {rejectionBreakdown[0] ? REJECTION_SCRIPTS[rejectionBreakdown[0].type] : 'Log rejections to get custom scripts.'}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Trend chart */}
          {trendData.length > 1 && (
            <Card className="space-y-4">
              <h3 className="font-bold text-text-primary flex items-center gap-2 text-sm">
                <BarChart2 size={16} className="text-accent" />
                Weekly Rejection Trend
              </h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                    <XAxis dataKey="week" tick={{ fontSize: 10, fill: '#6c7086' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#6c7086' }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        background: '#1e1e2e', border: '1px solid #2a2a3e',
                        borderRadius: 8, fontSize: 12, color: '#cdd6f4',
                      }}
                    />
                    <Bar dataKey="total" name="Rejections" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[11px] text-text-muted text-center">
                If this goes down, your pitch is improving. Every rejection sharpens your words.
              </p>
            </Card>
          )}

          {/* Recent rejection log */}
          <Card className="space-y-3">
            <h3 className="font-bold text-text-primary flex items-center gap-2 text-sm">
              <List size={16} className="text-accent" />
              Recent Rejection Log
            </h3>
            {notInterestedCalls.slice(0, 10).map((call) => (
              <div key={call.id} className="flex items-center justify-between py-2 border-b border-border-subtle last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-sm font-medium text-text-primary truncate">{call.contactName}</span>
                  <span className="text-xs text-text-muted shrink-0">{call.contactPhone}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {call.rejectionData ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-500 font-medium">
                      {REJECTION_LABELS[call.rejectionData.reasonType]}
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-surface text-text-muted">No reason</span>
                  )}
                </div>
              </div>
            ))}
            {notInterestedCalls.length === 0 && (
              <p className="text-xs text-text-muted py-4 text-center">No "Not Interested" calls yet</p>
            )}
          </Card>
        </div>
      )}
    </PageWrapper>
  );
}
