import { useState } from 'react';
import { Settings2 } from 'lucide-react';
import { useColdCallsStore } from '../../store/coldCallsStore';
import { ColdCallTargets } from '../../types/coldCalls';

export const TargetSettings = () => {
  const { targets, updateTargets } = useColdCallsStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ColdCallTargets>(targets);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateTargets(form);
      setOpen(false);
    } catch {
      // handled by store
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-text-primary">Targets</h3>
        <button
          onClick={() => {
            setForm(targets);
            setOpen(!open);
          }}
          className="p-2 text-text-muted hover:text-accent transition-colors"
        >
          <Settings2 size={18} />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-text-muted">Daily</p>
          <p className="text-2xl font-bold text-text-primary">{targets.daily}</p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Weekly</p>
          <p className="text-2xl font-bold text-text-primary">{targets.weekly}</p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Monthly</p>
          <p className="text-2xl font-bold text-text-primary">{targets.monthly}</p>
        </div>
      </div>
      {open && (
        <div className="mt-4 pt-4 border-t border-border-subtle space-y-3">
          {(['daily', 'weekly', 'monthly'] as const).map((key) => (
            <div key={key}>
              <label className="block text-xs text-text-muted mb-1 capitalize">{key}</label>
              <input
                type="number"
                min={1}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: Math.max(1, Number(e.target.value)) })}
                className="w-full rounded-xl border border-border-subtle bg-bg-app px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          ))}
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Targets'}
          </button>
        </div>
      )}
    </div>
  );
};
