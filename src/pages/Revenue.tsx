// FILE: src/pages/Revenue.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useStats } from '../hooks/useStats';
import { useLeads } from '../hooks/useLeads';
import { StatCard } from '../components/ui/StatCard';
import { RevenueChart } from '../components/charts/RevenueChart';
import { PipelineDonut } from '../components/charts/PipelineDonut';
import { Table } from '../components/ui/Table';
import { formatCurrency } from '../utils/calculations';
import { IndianRupee, TrendingUp, Wallet, CreditCard, PiggyBank, Receipt } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { RevenuePulse } from '../components/charts/RevenuePulse';

export const Revenue: React.FC = () => {
  const stats = useStats();
  const { allLeads } = useLeads();

  const revenueLeads = allLeads.filter(l => l.revenue > 0).sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());

  const revenueData = stats.last6Months;

  const pipelineData = [
    { name: 'Pending', value: stats.pendingRevenue },
    { name: 'Collected', value: stats.currentMonthRevenue },
  ];

  return (
    <PageWrapper>
      <div className="space-y-8 pb-12">
        <RevenuePulse 
          collected={stats.currentMonthRevenue} 
          pending={stats.pendingRevenue} 
          trend={stats.revenueTrend} 
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <Card className="lg:col-span-2 space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <TrendingUp size={18} className="mr-2 text-accent" />
              Revenue Growth
            </h3>
            <RevenueChart data={revenueData} />
          </Card>
          <Card className="space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <PiggyBank size={18} className="mr-2 text-success" />
              Revenue Split
            </h3>
            <PipelineDonut data={pipelineData} />
          </Card>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-text-primary flex items-center">
            <Receipt size={18} className="mr-2 text-accent" />
            Recent Transactions
          </h3>
          <Table headers={['Clinic', 'Invoice #', 'Deal Value', 'Collected', 'Balance', 'Status']}>
            {revenueLeads.map((l) => (
              <tr key={l.id} className="hover:bg-bg-hover transition-colors">
                <td className="px-4 py-3 font-bold text-text-primary">{l.clinicName}</td>
                <td className="px-4 py-3 font-mono text-xs text-text-muted">{l.invoiceNumber || '—'}</td>
                 <td className="px-4 py-3 font-bold text-success">{formatCurrency(l.revenue)}</td>
                <td className="px-4 py-3 font-bold text-warning">{formatCurrency(l.dealValue - l.revenue)}</td>
                <td className="px-4 py-3 text-xs font-medium text-text-muted">{l.paymentStatus}</td>
              </tr>
            ))}
          </Table>
        </div>
      </div>
    </PageWrapper>
  );
};
