// FILE: src/components/projects/ProjectCard.tsx
import React from 'react';
import { Lead } from '../../types';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { formatCurrency } from '../../utils/calculations';
import { getDaysLeft } from '../../utils/dateHelpers';
import { Calendar, Clock, CheckCircle2, AlertCircle, IndianRupee } from 'lucide-react';
import { useUIStore } from '../../store/uiStore';

interface ProjectCardProps {
  project: Lead;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const { openDrawer } = useUIStore();
  const daysLeft = getDaysLeft(project.deadline);
  const isOverdue = daysLeft !== null && daysLeft < 0;
  const isUrgent = daysLeft !== null && daysLeft <= 3 && daysLeft >= 0;

  return (
    <Card 
      hoverable 
      className={`relative overflow-hidden border-l-4 ${isOverdue ? 'border-l-danger' : isUrgent ? 'border-l-warning' : 'border-l-accent'}`}
      onClick={() => openDrawer(project.id)}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h4 className="font-bold text-text-primary">{project.clinicName}</h4>
            <p className="text-xs text-text-muted">Dr. {project.doctorName}</p>
          </div>
          <Badge variant={project.status === 'Revision' ? 'warning' : 'info'}>
            {project.status}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] uppercase tracking-wider font-bold text-text-muted">
          <div className="flex items-center space-x-1">
            <Calendar size={12} />
            <span>{project.deadline ? new Date(project.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'No Deadline'}</span>
          </div>
          <div className="flex items-center justify-end space-x-1">
            <Clock size={12} />
            <span className={isOverdue ? 'text-danger' : isUrgent ? 'text-warning' : 'text-success'}>
              {isOverdue ? `OVERDUE ${Math.abs(daysLeft)}d` : daysLeft !== null ? `${daysLeft}d left` : '—'}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-medium">
            <span className="text-text-muted">Payment Progress</span>
            <span className="text-text-primary">{project.paymentStatus}</span>
          </div>
          <ProgressBar 
            value={project.revenue} 
            max={project.dealValue} 
            color={project.paymentStatus === 'Full Paid' ? 'bg-success' : 'bg-accent'}
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
          <div className="flex items-center space-x-1 text-xs font-bold text-text-primary">
            <IndianRupee size={12} />
            <span>{formatCurrency(project.dealValue - project.revenue)} due</span>
          </div>
          {project.scopeConfirmed === 'YES' ? (
            <div className="flex items-center space-x-1 text-success">
              <CheckCircle2 size={14} />
              <span className="text-[10px] font-bold uppercase">Scope OK</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1 text-warning">
              <AlertCircle size={14} />
              <span className="text-[10px] font-bold uppercase">Scope?</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
