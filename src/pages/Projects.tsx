// FILE: src/pages/Projects.tsx
import React from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { ProjectBoard } from '../components/projects/ProjectBoard';
import { useProjects } from '../hooks/useProjects';
import { Card } from '../components/ui/Card';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { formatCurrency } from '../utils/calculations';
import { formatDate, getDaysLeft } from '../utils/dateHelpers';
import { useUIStore } from '../store/uiStore';
import { LeadDetailDrawer } from '../components/leads/LeadDetailDrawer';
import { AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

export const Projects: React.FC = () => {
  const { activeProjects, waitlistedLeads } = useProjects();
  const { openDrawer } = useUIStore();

  return (
    <PageWrapper>
      <div className="space-y-10 pb-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Active Projects</h2>
            <p className="text-sm text-text-muted">Manage your current workload and deadlines.</p>
          </div>
        </div>

        <ProjectBoard />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <Clock size={18} className="mr-2 text-accent" />
              Project Health Summary
            </h3>
            <Table headers={['Clinic', 'Status', 'Days Left', 'Balance', 'Scope', 'Action']}>
              {activeProjects.map((p) => {
                const daysLeft = getDaysLeft(p.deadline);
                return (
                  <tr key={p.id} className="hover:bg-bg-hover transition-colors cursor-pointer" onClick={() => openDrawer(p.id)}>
                    <td className="px-4 py-3 font-bold text-text-primary">{p.clinicName}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.status === 'Revision' ? 'warning' : 'info'}>{p.status}</Badge>
                    </td>
                    <td className={`px-4 py-3 font-mono text-xs ${daysLeft !== null && daysLeft < 0 ? 'text-danger font-bold' : 'text-text-muted'}`}>
                      {daysLeft !== null ? (daysLeft < 0 ? `OVERDUE ${Math.abs(daysLeft)}d` : `${daysLeft}d left`) : '—'}
                    </td>
                    <td className="px-4 py-3 font-bold text-text-primary">{formatCurrency(p.dealValue - p.revenue)}</td>
                    <td className="px-4 py-3">
                      {p.scopeConfirmed === 'YES' ? <CheckCircle2 size={16} className="text-success" /> : <AlertCircle size={16} className="text-warning" />}
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm">Details</Button>
                    </td>
                  </tr>
                );
              })}
            </Table>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-text-primary flex items-center">
              <Clock size={18} className="mr-2 text-warning" />
              Waitlist (Next in Line)
            </h3>
            <div className="space-y-3">
              {waitlistedLeads.length === 0 ? (
                <Card className="border-dashed text-center py-8 text-text-muted text-sm">
                  Waitlist is empty
                </Card>
              ) : (
                waitlistedLeads.map((l) => (
                  <Card key={l.id} className="p-3 flex items-center justify-between hover:border-accent transition-all cursor-pointer" onClick={() => openDrawer(l.id)}>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-text-primary">{l.clinicName}</p>
                      <p className="text-[10px] text-text-muted">Added {formatDate(l.dateAdded)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-accent">{formatCurrency(l.dealValue)}</p>
                      <Badge variant={l.depositAmount ? 'success' : 'outline'}>
                        {l.depositAmount ? 'Deposit Paid' : 'No Deposit'}
                      </Badge>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
      <LeadDetailDrawer />
    </PageWrapper>
  );
};
