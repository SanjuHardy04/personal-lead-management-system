// FILE: src/pages/Analytics.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAnalytics } from '../hooks/useAnalytics';
import { Card } from '../components/ui/Card';
import { FunnelChart } from '../components/charts/FunnelChart';
import { ConversionTrend } from '../components/charts/ConversionTrend';
import { WeeklyPace } from '../components/charts/WeeklyPace';
import { BarChart2, Filter, Zap, Target } from 'lucide-react';
import { Table } from '../components/ui/Table';

export const Analytics: React.FC = () => {
  const { funnelData, trendData, paceData, score, grade, servicePerformance } = useAnalytics();

  return (
    <PageWrapper title="Analytics & Insights">
      <div className="space-y-8 pb-12">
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
      </div>
    </PageWrapper>
  );
};
