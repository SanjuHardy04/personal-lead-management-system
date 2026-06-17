// FILE: src/components/settings/OwnerSettings.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { useSettingsStore } from '../../store/settingsStore';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';
import { Video, Phone } from 'lucide-react';

export const OwnerSettings: React.FC = () => {
  const { owner, updateOwner, saveAllToFirestore } = useSettingsStore();
  const { register, handleSubmit, reset } = useForm({ defaultValues: owner });

  React.useEffect(() => {
    reset(owner);
  }, [owner, reset]);

  const onSubmit = async (data: any) => {
    updateOwner(data);
    const success = await saveAllToFirestore();
    if (success) {
      toast.success('Settings saved to cloud!');
    } else {
      toast.error('Cloud save failed. Settings saved locally only.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <Input label="Your Name" {...register('name')} />
        <Input label="Niche" {...register('niche')} />
      </div>
      <div className="grid grid-cols-2 gap-6">
        <Input label="UPI ID" {...register('upiId')} />
        <Input label="Currency Symbol" {...register('currency')} />
      </div>
      <div className="grid grid-cols-2 gap-6">
        <Input label="Standard Deal Value (₹)" type="number" {...register('standardDealValue', { valueAsNumber: true })} />
        <Input label="Min Deal Value (₹)" type="number" {...register('minDealValue', { valueAsNumber: true })} />
      </div>
      <div className="grid grid-cols-2 gap-6">
        <Input label="Weekly Slot Max" type="number" {...register('weeklySlotMax', { valueAsNumber: true })} />
        <div />
      </div>
      <div className="grid grid-cols-2 gap-6">
        <Input label="Monthly Client Target" type="number" {...register('monthlyClientTarget', { valueAsNumber: true })} />
        <Input label="Daily Outreach Target" type="number" {...register('dailyOutreachTarget', { valueAsNumber: true })} />
      </div>
      <div className="p-4 bg-accent/5 rounded-2xl border border-accent/20 space-y-4">
        <div className="flex items-center gap-2 text-accent">
          <Video size={18} />
          <h3 className="font-bold text-sm uppercase tracking-widest">Master Meeting Link</h3>
        </div>
        <p className="text-xs text-text-muted">This link will be provided instantly to clients after booking. No more "Verify" screens.</p>
        <Input
          label="Your Permanent Google Meet Link"
          placeholder="https://meet.google.com/abc-defg-hij"
          {...register('googleMeetLink')}
        />
      </div>

      <div className="p-4 bg-blue-500/5 rounded-2xl border border-blue-500/20 space-y-4">
        <div className="flex items-center gap-2 text-blue-400">
          <Phone size={18} />
          <h3 className="font-bold text-sm uppercase tracking-widest">Revenue Goal</h3>
        </div>
        <p className="text-xs text-text-muted">Shows a live countdown bar at the top of every page tracking your earnings against target.</p>
        <div className="grid grid-cols-2 gap-6">
          <Input label="Target Amount (₹)" type="number" {...register('revenueGoal', { valueAsNumber: true })} />
          <Input label="Deadline Date" type="date" {...register('revenueGoalDeadline')} />
        </div>
      </div>

      <div className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/20 space-y-4">
        <div className="flex items-center gap-2 text-orange-400">
          <Phone size={18} />
          <h3 className="font-bold text-sm uppercase tracking-widest">Cold Call Targets</h3>
        </div>
        <p className="text-xs text-text-muted">Set monthly target. Daily and weekly auto-calculate from this. Resets on 1st of each month.</p>
        <Input label="Monthly Call Target" type="number" {...register('monthlyCallTarget', { valueAsNumber: true })} />
      </div>

      <Button type="submit">Save Changes</Button>
    </form>
  );
};
