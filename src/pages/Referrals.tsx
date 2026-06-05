// FILE: src/pages/Referrals.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useLeads } from '../hooks/useLeads';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Share2, Users, TrendingUp, Gift } from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';

export const Referrals: React.FC = () => {
  const { allLeads } = useLeads();

  const referralLeads = allLeads.filter(l => l.source === 'Referral');
  const closedWithoutReferral = allLeads.filter(l => l.status === 'Deal Closed' && !l.referralGivenTo);

  return (
    <PageWrapper>
      <div className="space-y-8 pb-12">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Referrals" value={referralLeads.length} icon={<Share2 size={20} />} />
          <StatCard label="Converted" value={referralLeads.filter(l => l.status === 'Deal Closed').length} icon={<Users size={20} />} />
          <StatCard label="Conv Rate" value="15%" icon={<TrendingUp size={20} />} />
          <StatCard label="Referral Revenue" value="₹45,000" icon={<Gift size={20} />} />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <Users size={18} className="mr-2 text-accent" />
              Referral Pipeline
            </h3>
            <Table headers={['Clinic', 'Referrer', 'Status', 'Value']}>
              {referralLeads.map((l) => (
                <tr key={l.id} className="hover:bg-bg-hover transition-colors">
                  <td className="px-4 py-3 font-bold text-text-primary">{l.clinicName}</td>
                  <td className="px-4 py-3 text-xs text-text-muted">{l.referredBy || 'Unknown'}</td>
                  <td className="px-4 py-3">
                    <Badge variant="info">{l.status}</Badge>
                  </td>
                  <td className="px-4 py-3 font-bold text-text-primary">₹{l.dealValue}</td>
                </tr>
              ))}
            </Table>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <Gift size={18} className="mr-2 text-warning" />
              Ask for Referral
            </h3>
            <div className="space-y-3">
              {closedWithoutReferral.map((l) => (
                <Card key={l.id} className="p-4 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-text-primary">{l.clinicName}</p>
                    <p className="text-xs text-text-muted">Deal closed 5 days ago</p>
                  </div>
                  <button className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white hover:bg-accent/90 transition-all">
                    Send Message
                  </button>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
