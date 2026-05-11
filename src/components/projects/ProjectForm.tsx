// FILE: src/components/projects/ProjectForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { useLeadsStore } from '../../store/leadsStore';
import { SLOT_WEEKS, SCOPE_OPTIONS } from '../../constants/constants';
import toast from 'react-hot-toast';

interface ProjectFormProps {
  leadId: string;
  onSuccess: () => void;
}

export const ProjectForm: React.FC<ProjectFormProps> = ({ leadId, onSuccess }) => {
  const { leads, updateLead } = useLeadsStore();
  const lead = leads.find(l => l.id === leadId);
  const { register, handleSubmit } = useForm({
    defaultValues: {
      startDate: lead?.startDate || '',
      deadline: lead?.deadline || '',
      slotWeek: lead?.slotWeek || 'Week 1',
      scopeConfirmed: lead?.scopeConfirmed || 'PENDING',
      invoiceNumber: lead?.invoiceNumber || '',
    }
  });

  const onSubmit = (data: any) => {
    updateLead(leadId, data);
    toast.success('Project details updated');
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Start Date" type="date" {...register('startDate')} />
        <Input label="Deadline" type="date" {...register('deadline')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select label="Slot Week" options={SLOT_WEEKS.map(w => ({ label: w, value: w }))} {...register('slotWeek')} />
        <Select label="Scope Confirmed" options={SCOPE_OPTIONS.map(o => ({ label: o, value: o }))} {...register('scopeConfirmed')} />
      </div>
      <Input label="Invoice Number" {...register('invoiceNumber')} />
      <Button className="w-full" type="submit">Save Project Details</Button>
    </form>
  );
};
