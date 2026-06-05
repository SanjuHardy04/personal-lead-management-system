// FILE: src/components/leads/LeadForm.tsx
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { MessageSquare } from 'lucide-react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { useLeadsStore } from '../../store/leadsStore';
import { CITIES, PROJECT_TYPES, LEAD_SOURCES } from '../../constants/constants';
import { getWAName } from '../../utils/calculations';
import { validatePhone } from '../../utils/validators';
import toast from 'react-hot-toast';

interface LeadFormProps {
  onSuccess: () => void;
}

export const LeadForm: React.FC<LeadFormProps> = ({ onSuccess }) => {
  const { addLead, leads } = useLeadsStore();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  const watchedClinic = watch('clinicName', '');
  const watchedDoctor = watch('doctorName', '');
  const waPreview = getWAName(watchedClinic || '', watchedDoctor || '');

  const onSubmit = async (data: any) => {
    const phoneError = validatePhone(data.phone);
    if (phoneError) {
      toast.error(phoneError);
      return;
    }

    const duplicate = leads.find(l => l.phone === data.phone);
    if (duplicate) {
      toast.error(`Duplicate phone! Lead exists: ${duplicate.clinicName} (${duplicate.id})`);
      return;
    }

    try {
      await addLead({
        clinicName: data.clinicName,
        doctorName: data.doctorName || '',
        phone: data.phone,
        city: data.city,
        status: 'New',
        dealValue: Number(data.dealValue) || 15000,
        projectType: data.projectType as any,
        source: data.source as any,
        notes: data.notes || '',
        scopeConfirmed: 'PENDING',
      });

      toast.success('Lead added successfully!');
      onSuccess();
    } catch {
      toast.error('Failed to add lead. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Clinic Name *"
          placeholder="e.g. Smile Dental"
          {...register('clinicName', { required: 'Required' })}
          error={errors.clinicName?.message as string}
        />
        <Input
          label="Doctor Name (optional)"
          placeholder="e.g. Dr. Arjun"
          {...register('doctorName')}
        />
      </div>

      {/* Live WA name preview */}
      {waPreview && (
        <div className="flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-500/5 px-3 py-2">
          <MessageSquare size={13} className="text-green-400 shrink-0" />
          <span className="text-[11px] text-text-muted">WhatsApp Save Name:</span>
          <span className="text-[11px] font-bold text-green-400 truncate">{waPreview}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Phone Number *"
          placeholder="10-digit mobile"
          {...register('phone', { required: 'Required' })}
          error={errors.phone?.message as string}
        />
        <Select
          label="City"
          options={CITIES.map(c => ({ label: c, value: c }))}
          {...register('city')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Project Type"
          options={PROJECT_TYPES.map(t => ({ label: t, value: t }))}
          {...register('projectType')}
        />
        <Select
          label="Lead Source"
          options={LEAD_SOURCES.map(s => ({ label: s, value: s }))}
          {...register('source')}
        />
      </div>

      <Input
        label="Deal Value (₹)"
        type="number"
        defaultValue={15000}
        {...register('dealValue')}
      />

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-text-muted uppercase tracking-wider">Notes</label>
        <textarea
          className="w-full rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent min-h-[100px]"
          placeholder="Any initial context..."
          {...register('notes')}
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <Button variant="outline" className="flex-1" type="button" onClick={onSuccess}>Cancel</Button>
        <Button className="flex-1" type="submit" isLoading={isSubmitting}>Create Lead</Button>
      </div>
    </form>
  );
};
