import { useColdCallsStore } from '../../store/coldCallsStore';

export const TargetSettings = () => {
  const { targets } = useColdCallsStore();

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
      <h3 className="text-lg font-bold text-text-primary mb-4">Targets</h3>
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
    </div>
  );
};
