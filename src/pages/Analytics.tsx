import React, { useState } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAnalytics } from '../hooks/useAnalytics';
import { useRejectionAnalytics } from '../hooks/useRejectionAnalytics';
import { Card } from '../components/ui/Card';
import { Tabs } from '../components/ui/Tabs';
import { FunnelChart } from '../components/charts/FunnelChart';
import { ConversionTrend } from '../components/charts/ConversionTrend';
import { WeeklyPace } from '../components/charts/WeeklyPace';
import { BarChart2, Filter, Zap, Target, Lightbulb, TrendingDown, XCircle } from 'lucide-react';
import { Table } from '../components/ui/Table';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { REJECTION_LABELS, REJECTION_SCRIPTS } from '../types/coldCalls';
import { useColdCallsStore } from '../store/coldCallsStore';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'rejections', label: 'Rejections', icon: <XCircle size={14} /> },
];

export const Analytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { funnelData, trendData, paceData, score, grade, servicePerformance } = useAnalytics();

  return (
    <PageWrapper title="Analytics & Insights">
      <div className="mb-6">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>
      <div className="space-y-8 pb-12">
        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <Card className="space-y-4">
                <h3 className="font-bold text-text-primary flex items-center">
                  <Filter size={18} className="mr-2 text-accent" />
                  Conversion Funnel
                </h3>
                <FunnelChart data={funnelData} />
              </Card>
              <Card className="space-y-4">
                <h3 className="font-bold text-text-primary flex items-center">
                  <Zap size={18} className="mr-2 text-warning" />
                  Conversion Trend (%)
                </h3>
                <ConversionTrend data={trendData} />
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <Card className="lg:col-span-2 space-y-4">
                <h3 className="font-bold text-text-primary flex items-center">
                  <Target size={18} className="mr-2 text-danger" />
                  Weekly Outreach Pace
                </h3>
                <WeeklyPace data={paceData} />
              </Card>
              <Card className="space-y-4">
                <h3 className="font-bold text-text-primary flex items-center">
                  <BarChart2 size={18} className="mr-2 text-info" />
                  Efficiency Score
                </h3>
                <div className="flex flex-col items-center justify-center h-[240px] space-y-4">
                  <div className="relative h-32 w-32">
                    <svg className="h-full w-full" viewBox="0 0 36 36">
                      <path className="stroke-bg-surface" strokeWidth="3" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <path 
                        className="stroke-accent transition-all duration-1000" 
                        strokeWidth="3" 
                        strokeDasharray={`${score}, 100`} 
                        strokeLinecap="round" 
                        fill="none" 
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-text-primary">{score}</span>
                      <span className="text-[10px] font-bold uppercase text-text-muted">Grade {grade}</span>
                    </div>
                  </div>
                  <p className="text-xs text-center text-text-muted px-4">
                    {score > 70 ? "Your conversion rate is looking great! Keep it up!" : "Focus on improving lead quality to boost your efficiency score."}
                  </p>
                </div>
              </Card>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-text-primary">Service Performance</h3>
              <Table headers={['Service', 'Total Leads', 'Closed', 'Conv %', 'Avg Deal', 'Verdict']}>
                {servicePerformance.map((s) => (
                  <tr key={s.name} className="hover:bg-bg-hover transition-colors">
                    <td className="px-4 py-3 font-bold text-text-primary">{s.name}</td>
                    <td className="px-4 py-3 text-text-muted">{s.leads}</td>
                    <td className="px-4 py-3 text-text-muted">{s.closed}</td>
                    <td className="px-4 py-3 font-bold text-success">{s.conv}</td>
                    <td className="px-4 py-3 text-text-primary">{s.deal}</td>
                    <td className="px-4 py-3 text-xs font-medium text-accent">{s.verdict}</td>
                  </tr>
                ))}
              </Table>
            </div>
          </>
        )}

        {activeTab === 'rejections' && <RejectionAnalyticsSection />}
      </div>
    </PageWrapper>
  );
};

const PIE_COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#8b5cf6'];

function RejectionAnalyticsSection() {
  const { rejectionBreakdown, totalRejections, rejectionRate, topTip, weeklyTrend, learningRate } = useRejectionAnalytics();
  const { calls } = useColdCallsStore();
  const totalCalls = calls.length;

  if (totalRejections === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-16 text-center">
        <XCircle size={40} className="text-text-muted/30 mb-4" />
        <p className="text-sm font-medium text-text-muted">No rejection data yet</p>
        <p className="text-xs text-text-muted/60 mt-1 max-w-sm">
          Log some cold calls with "Not Interested" outcome and pick a rejection reason.
          Every "No" is a lesson — track it here.
        </p>
      </Card>
    );
  }

  const pieData = rejectionBreakdown.map((r) => ({
    name: REJECTION_LABELS[r.type] || r.type,
    value: r.count,
  }));

  const trendData = weeklyTrend.map((w) => ({
    week: w.week.slice(5),
    total: w.totalRejections,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b border-border-subtle pb-2">
        <XCircle size={18} className="text-red-500" />
        <h2 className="font-bold text-text-primary">Rejection Intelligence</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="space-y-4">
          <h3 className="font-bold text-text-primary flex items-center gap-2 text-sm">
            <TrendingDown size={16} className="text-orange-500" />
            Rejection Breakdown (What's Going Wrong?)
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
                  {totalRejections} rejections out of {totalCalls} calls ({rejectionRate}% rate)
                </div>
              </div>
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <h3 className="font-bold text-text-primary flex items-center gap-2 text-sm">
            <Lightbulb size={16} className="text-yellow-500" />
            Your Action Plan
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
            <div className="flex items-center gap-2 text-[11px] text-text-muted">
              <span>Learning Rate: {learningRate}%</span>
              <div className="flex-1 h-1.5 rounded-full bg-bg-app overflow-hidden max-w-[100px]">
                <div className="h-full rounded-full bg-accent" style={{ width: `${learningRate}%` }} />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {trendData.length > 1 && (
        <Card className="space-y-4">
          <h3 className="font-bold text-text-primary flex items-center gap-2 text-sm">
            <BarChart2 size={16} className="text-accent" />
            Rejection Trend (Weekly)
          </h3>
          <div className="h-48">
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
            If this line goes down, your pitch is improving. Every rejection = a lesson learned.
          </p>
        </Card>
      )}
    </div>
  );
}
