import React from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { Clock, Save } from 'lucide-react';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';

export const TimingSettings: React.FC = () => {
  const { timing, updateTiming, saveAllToFirestore } = useSettingsStore();

  const handleChange = (key: string, value: string) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue)) {
      updateTiming({ [key]: numValue });
    }
  };

  const handleSave = async () => {
    const success = await saveAllToFirestore();
    if (success) {
      toast.success('Alert thresholds saved to cloud!');
    } else {
      toast.error('Cloud save failed. Alert thresholds saved locally only.');
    }
  };

  const fields = [
    { key: 'followup1Days', label: 'Follow-Up 1 (Days)', description: 'Days after outreach to trigger first follow-up alert.' },
    { key: 'followup2Days', label: 'Follow-Up 2 (Days)', description: 'Days after FU1 to trigger second follow-up alert.' },
    { key: 'deadAfterFu2Days', label: 'Mark Dead After FU2 (Days)', description: 'Days after FU2 to suggest marking lead as dead.' },
    { key: 'staleDays', label: 'Stale Lead (Days)', description: 'Days of inactivity before a lead is marked as stale.' },
    { key: 'proposalFollowupDays', label: 'Proposal Follow-Up (Days)', description: 'Days after sending proposal to trigger follow-up alert.' },
    { key: 'contractAlertDays', label: 'Contract Reminder (Days)', description: 'Days after sending contract for first reminder.' },
    { key: 'contractUrgentDays', label: 'Contract Urgent (Days)', description: 'Days after sending contract for critical alert.' },
    { key: 'negotiationMaxDays', label: 'Negotiation Stalled (Days)', description: 'Days in negotiation without progress.' },
    { key: 'deadlineWarningDays', label: 'Deadline Warning (Days)', description: 'Days before project deadline to show warning.' },
    { key: 'finalPaymentEscalateDays', label: 'Payment Escalation (Days)', description: 'Days after final reminder to escalate payment.' },
    { key: 'archiveDeadDays', label: 'Archive Dead Leads (Days)', description: 'Days after marking dead to suggest archiving.' },
    { key: 'archiveClosedDays', label: 'Archive Closed Deals (Days)', description: 'Days after closing deal to suggest archiving.' },
    { key: 'reoutreachDays', label: 'Re-outreach Cycle (Days)', description: 'Days after marking dead to suggest re-outreach.' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 text-accent">
          <Clock size={24} />
          <h4 className="font-bold text-text-primary">Alert Thresholds</h4>
        </div>
        <Button onClick={handleSave} className="flex items-center space-x-2">
          <Save size={16} />
          <span>Save Changes</span>
        </Button>
      </div>

      <p className="text-sm text-text-muted">
        Customize the number of days for each alert trigger. These settings control when notifications appear in your Alerts panel and Telegram.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map((field) => (
          <div key={field.key} className="space-y-2">
            <label className="block text-sm font-medium text-text-primary">
              {field.label}
            </label>
            <input
              type="number"
              value={(timing as any)[field.key]}
              onChange={(e) => handleChange(field.key, e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-bg-app p-2.5 text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
            <p className="text-xs text-text-muted">{field.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
