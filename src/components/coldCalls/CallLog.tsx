import { useState } from 'react';
import { PhoneCall, Voicemail, XCircle, ArrowRight, PhoneOff, Trash2 } from 'lucide-react';
import { useColdCallsStore } from '../../store/coldCallsStore';
import { CallOutcome } from '../../types/coldCalls';
import { format, parseISO } from 'date-fns';

const outcomeConfig: Record<CallOutcome, { icon: typeof PhoneCall; color: string; label: string }> = {
  connected: { icon: PhoneCall, color: 'text-green-500', label: 'Connected' },
  voicemail: { icon: Voicemail, color: 'text-yellow-500', label: 'Voicemail' },
  no_answer: { icon: PhoneOff, color: 'text-orange-500', label: 'No Answer' },
  follow_up: { icon: ArrowRight, color: 'text-blue-500', label: 'Follow Up' },
  not_interested: { icon: XCircle, color: 'text-red-500', label: 'Not Interested' },
};

export const CallLog = () => {
  const { calls, deleteCall } = useColdCallsStore();
  const [deleting, setDeleting] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await deleteCall(id);
    } catch {
      // handled by store
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
      <h3 className="text-lg font-bold text-text-primary mb-4">Call Log</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-text-muted border-b border-border-subtle">
              <th className="text-left pb-3 font-medium">Date</th>
              <th className="text-left pb-3 font-medium">Contact</th>
              <th className="text-left pb-3 font-medium">Phone</th>
              <th className="text-left pb-3 font-medium">Outcome</th>
              <th className="text-left pb-3 font-medium hidden md:table-cell">Duration</th>
              <th className="text-left pb-3 font-medium hidden md:table-cell">Notes</th>
              <th className="text-right pb-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {calls.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-text-muted">
                  No calls logged yet
                </td>
              </tr>
            )}
            {calls.map((call) => {
              const cfg = outcomeConfig[call.outcome];
              const Icon = cfg.icon;
              return (
                <tr key={call.id} className="border-b border-border-subtle last:border-0">
                  <td className="py-3 text-text-primary whitespace-nowrap">
                    {format(parseISO(call.timestamp), 'MMM d, h:mm a')}
                  </td>
                  <td className="py-3 text-text-primary">{call.contactName}</td>
                  <td className="py-3 text-text-muted">{call.contactPhone}</td>
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1 text-xs ${cfg.color}`}>
                      <Icon size={12} />
                      {cfg.label}
                    </span>
                  </td>
                  <td className="py-3 text-text-muted text-xs hidden md:table-cell whitespace-nowrap">
                    {call.duration ? `${call.duration}m` : '-'}
                  </td>
                  <td className="py-3 text-text-muted text-xs hidden md:table-cell max-w-[200px] truncate">
                    {call.notes || '-'}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleDelete(call.id)}
                      disabled={deleting === call.id}
                      className="p-1.5 text-text-muted hover:text-danger transition-colors disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
