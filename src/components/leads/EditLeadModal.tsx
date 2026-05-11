// FILE: src/components/leads/EditLeadModal.tsx
import React, { useState, useEffect } from 'react';
import { X, RefreshCw, Copy, MessageSquare } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { useLeadsStore } from '../../store/leadsStore';
import { useUIStore } from '../../store/uiStore';
import { CITIES, PROJECT_TYPES, LEAD_SOURCES, STAGES } from '../../constants/constants';
import { getWAName } from '../../utils/calculations';
import { validatePhone } from '../../utils/validators';
import toast from 'react-hot-toast';

export const EditLeadModal: React.FC = () => {
  const { editLeadId, closeEditLead } = useUIStore();
  const { leads, updateLead } = useLeadsStore();

  useEffect(() => {
    if (editLeadId) {
      console.log('Rescue: EditLeadModal mounted with ID:', editLeadId);
    }
  }, [editLeadId]);

  const lead = leads.find(l => l.id === editLeadId);

  // WA name local state — starts as stored waName, user can edit freely
  const [waName, setWaName] = useState('');
  const [waNameCustomized, setWaNameCustomized] = useState(false);

  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm();

  const watchedClinic = watch('clinicName');
  const watchedDoctor = watch('doctorName');

  // Sync form values with lead data when it arrives
  useEffect(() => {
    if (lead) {
      reset({
        clinicName:  lead.clinicName  || '',
        doctorName:  lead.doctorName  || '',
        phone:       lead.phone       || '',
        city:        lead.city        || CITIES[0],
        projectType: lead.projectType || 'Website',
        source:      lead.source      || 'Manual Entry',
        dealValue:   lead.dealValue   || 15000,
        status:      lead.status      || 'New',
        notes:       lead.notes       || '',
      });
      setWaName(lead.waName || getWAName(lead.clinicName, lead.doctorName));
      setWaNameCustomized(false);
    }
  }, [lead, reset]);

  // Auto-update WA name when clinic/doctor changes — only if user hasn't customized
  useEffect(() => {
    if (!waNameCustomized) {
      setWaName(getWAName(watchedClinic || '', watchedDoctor || ''));
    }
  }, [watchedClinic, watchedDoctor, waNameCustomized]);

  // 🛡️ Rescue Guard: Hide if no ID (Moved below hooks)
  if (!editLeadId) return null;

  const handleResetWaName = () => {
    const auto = getWAName(watchedClinic || '', watchedDoctor || '');
    setWaName(auto);
    setWaNameCustomized(false);
  };

  const copyWaName = () => {
    if (!waName) return;
    navigator.clipboard.writeText(waName)
      .then(() => toast.success('WhatsApp Save Name copied!'))
      .catch(() => toast.error('Failed to copy'));
  };

  // Guard for missing lead or pending store sync
  if (!lead) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={closeEditLead}>
        <div className="flex flex-col items-center gap-3 p-8 rounded-2xl bg-bg-card border border-border-subtle shadow-2xl">
          <div className="h-8 w-8 border-3 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-text-muted uppercase tracking-widest">Warping to Lead Data...</p>
        </div>
      </div>
    );
  }

  const onSubmit = async (data: any) => {
    const phoneError = validatePhone(data.phone);
    if (phoneError) { toast.error(phoneError); return; }

    // Duplicate phone check — ignore the lead's own phone
    const duplicate = leads.find(l => l.phone === data.phone && l.id !== lead.id);
    if (duplicate) {
      toast.error(`Phone already used by: ${duplicate.clinicName}`);
      return;
    }

    try {
      await updateLead(lead.id, {
        clinicName:  data.clinicName,
        doctorName:  data.doctorName,
        phone:       data.phone,
        city:        data.city,
        projectType: data.projectType,
        source:      data.source,
        dealValue:   Number(data.dealValue) || 0,
        status:      data.status,
        notes:       data.notes,
        waName:      waName,   // saves whatever is in the WA name field (custom or auto)
      });

      toast.success('Lead updated!');
      closeEditLead();
    } catch (err) {
      toast.error('Update failed. Please retry.');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" onClick={closeEditLead}>
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-bg-card border border-border-subtle shadow-2xl flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border-subtle shrink-0">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Edit Lead</h2>
            <p className="text-xs text-text-muted mt-0.5">{lead.clinicName} · ID: {lead.id.slice(-6)}</p>
          </div>
          <button onClick={closeEditLead} className="text-text-muted hover:text-text-primary p-1 rounded-lg hover:bg-bg-surface transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-5 flex-1">

          {/* Row 1: Clinic + Doctor */}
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

          {/* WA Name Box — live preview + manual edit */}
          <div className="rounded-xl border border-border-subtle bg-bg-surface p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare size={14} className="text-green-400" />
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
                  WhatsApp Save Name (Contact Label)
                </span>
                {waNameCustomized && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold">
                    CUSTOM
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetWaName}
                  title="Reset to auto-generated"
                  className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-card transition-colors"
                >
                  <RefreshCw size={13} />
                </button>
                <button
                  type="button"
                  onClick={copyWaName}
                  title="Copy WhatsApp Save Name"
                  className="p-1.5 rounded-lg text-text-muted hover:text-green-400 hover:bg-bg-card transition-colors"
                >
                  <Copy size={13} />
                </button>
              </div>
            </div>
            <input
              type="text"
              value={waName}
              onChange={e => { setWaName(e.target.value); setWaNameCustomized(true); }}
              placeholder="Auto-generates from Clinic + Doctor name"
              className="w-full rounded-lg bg-bg-card border border-border-subtle px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-green-500 transition-colors"
            />
            <p className="text-[10px] text-text-muted">
              This is the name you save in WhatsApp for this contact.
              Edit freely — click <RefreshCw size={9} className="inline" /> to reset to auto-generated.
            </p>
          </div>

          {/* Row 2: Phone + City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone *"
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

          {/* Row 3: Project Type + Source */}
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

          {/* Row 4: Deal Value + Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Deal Value (₹)"
              type="number"
              {...register('dealValue')}
            />
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-muted uppercase tracking-wider">Status</label>
              <select
                className="w-full rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
                {...register('status')}
              >
                {STAGES.map(s => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-muted uppercase tracking-wider">Notes</label>
            <textarea
              className="w-full rounded-lg border border-border-subtle bg-bg-card px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent min-h-[90px]"
              placeholder="Any context, requirements, objections..."
              {...register('notes')}
            />
          </div>

          {/* Footer */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" type="button" onClick={closeEditLead}>
              Cancel
            </Button>
            <Button className="flex-1" type="submit" isLoading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
