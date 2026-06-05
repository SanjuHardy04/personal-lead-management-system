// FILE: src/pages/Waitlist.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useProjects } from '../hooks/useProjects';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { formatCurrency } from '../utils/calculations';
import { formatDate } from '../utils/dateHelpers';
import { Clock, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useUIStore } from '../store/uiStore';
import { LeadDetailDrawer } from '../components/leads/LeadDetailDrawer';

export const Waitlist: React.FC = () => {
  const { waitlistedLeads, slotsAvailable } = useProjects();
  const { openDrawer } = useUIStore();

  const withDeposit = waitlistedLeads.filter(l => l.depositAmount && l.depositAmount > 0);
  const withoutDeposit = waitlistedLeads.filter(l => !l.depositAmount || l.depositAmount === 0);

  return (
    <PageWrapper>
      <div className="space-y-8 pb-12">
        <div className="flex items-center justify-between rounded-2xl bg-accent/5 border border-accent/20 p-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-primary">Waitlist Management</h2>
            <p className="text-sm text-text-muted">Leads waiting for an active project slot.</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase text-accent">Current Availability</p>
            <p className="text-3xl font-bold text-text-primary">{slotsAvailable} Slots Open</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <CheckCircle2 size={18} className="mr-2 text-success" />
              Confirmed (With Deposit)
            </h3>
            <div className="space-y-4">
              {withDeposit.map((l, i) => (
                <Card key={l.id} className="p-4 flex items-center justify-between hover:border-success transition-all cursor-pointer" onClick={() => openDrawer(l.id)}>
                  <div className="flex items-center space-x-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10 text-success font-bold">
                      {i + 1}
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-text-primary">{l.clinicName}</p>
                      <p className="text-xs text-text-muted">Deposit: {formatCurrency(l.depositAmount || 0)}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <p className="text-xs font-bold text-text-primary">{formatCurrency(l.dealValue)}</p>
                    <Button size="sm" variant="success" disabled={slotsAvailable === 0}>
                      Promote <ArrowUpRight size={14} className="ml-1" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <Clock size={18} className="mr-2 text-warning" />
              Pending Deposit
            </h3>
            <div className="space-y-4">
              {withoutDeposit.map((l) => (
                <Card key={l.id} className="p-4 flex items-center justify-between hover:border-warning transition-all cursor-pointer" onClick={() => openDrawer(l.id)}>
                  <div className="space-y-1">
                    <p className="font-bold text-text-primary">{l.clinicName}</p>
                    <p className="text-xs text-text-muted">Added {formatDate(l.dateAdded)}</p>
                  </div>
                  <div className="text-right space-y-2">
                    <p className="text-xs font-bold text-text-primary">{formatCurrency(l.dealValue)}</p>
                    <Button size="sm" variant="outline">Request Deposit</Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
      <LeadDetailDrawer />
    </PageWrapper>
  );
};
