import { useState } from 'react';
import { Settings } from 'lucide-react';
import toast from 'react-hot-toast';
import { useColdCallsStore } from '../../store/coldCallsStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useNavigate } from 'react-router-dom';

export const TargetSettings = () => {
  const { targets } = useColdCallsStore();
  const { owner, updateOwner } = useSettingsStore();
  const [editing, setEditing] = useState(false);
  const [monthlyValue, setMonthlyValue] = useState(String(targets.monthly));
  const navigate = useNavigate();

  const handleSave = async () => {
    const val = parseInt(monthlyValue, 10);
    if (!val || val < 1) {
      toast.error('Monthly target must be at least 1');
      return;
    }
    try {
      await updateOwner({ monthlyCallTarget: val });
      useColdCallsStore.getState().recomputeTargets();
      toast.success(`Monthly target set to ${val} calls`);
      setEditing(false);
    } catch {
      toast.error('Failed to save target');
    }
  };

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-text-primary">Targets</h3>
        {!editing ? (
          <button
            onClick={() => { setMonthlyValue(String(targets.monthly)); setEditing(true); }}
            className="flex items-center gap-1.5 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-text-muted hover:text-text-primary hover:border-accent/50 transition-colors"
          >
            <Settings size={12} />
            Edit
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditing(false)}
              className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-text-muted hover:text-text-primary transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent/90 transition-colors"
            >
              Save
            </button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-text-muted">Daily</p>
          {editing ? (
            <div>
              <p className="text-2xl font-bold text-text-primary">{Math.round(parseInt(monthlyValue || '0', 10) / 30)}</p>
              <p className="text-[10px] text-text-muted">auto-calculated</p>
            </div>
          ) : (
            <p className="text-2xl font-bold text-text-primary">{targets.daily}</p>
          )}
        </div>
        <div>
          <p className="text-xs text-text-muted">Weekly</p>
          {editing ? (
            <div>
              <p className="text-2xl font-bold text-text-primary">{Math.round(parseInt(monthlyValue || '0', 10) / 4)}</p>
              <p className="text-[10px] text-text-muted">auto-calculated</p>
            </div>
          ) : (
            <p className="text-2xl font-bold text-text-primary">{targets.weekly}</p>
          )}
        </div>
        <div>
          <p className="text-xs text-text-muted">Monthly</p>
          {editing ? (
            <input
              type="number"
              min={1}
              value={monthlyValue}
              onChange={(e) => setMonthlyValue(e.target.value)}
              className="w-24 rounded-lg border border-border-subtle bg-bg-app px-2 py-1 text-xl font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
              autoFocus
            />
          ) : (
            <p className="text-2xl font-bold text-text-primary">{targets.monthly}</p>
          )}
        </div>
      </div>
      {!editing && (
        <button
          onClick={() => navigate('/settings')}
          className="mt-3 text-[10px] text-text-muted hover:text-accent transition-colors"
        >
          Configure in Settings
        </button>
      )}
    </div>
  );
};