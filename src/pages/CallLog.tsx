import { useEffect, useState } from 'react';
import { PhoneCall, XCircle, ArrowRight, PhoneOff, Trash2, Search } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useColdCallsStore } from '../store/coldCallsStore';
import { CallOutcome } from '../types/coldCalls';
import { format, parseISO } from 'date-fns';

const outcomeConfig: Record<CallOutcome, { icon: typeof PhoneCall; color: string; label: string }> = {
  connected: { icon: PhoneCall, color: 'text-green-500', label: 'Connected' },
  no_answer: { icon: PhoneOff, color: 'text-orange-500', label: 'No Answer' },
  follow_up: { icon: ArrowRight, color: 'text-blue-500', label: 'Follow Up' },
  not_interested: { icon: XCircle, color: 'text-red-500', label: 'Not Interested' },
};

const outcomes = Object.keys(outcomeConfig) as CallOutcome[];

export const CallLog = () => {
  const { calls, subscribe, unsubscribe, deleteCall, loading } = useColdCallsStore();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterOutcome, setFilterOutcome] = useState<CallOutcome | 'all'>('all');

  useEffect(() => {
    subscribe();
    return () => unsubscribe();
  }, [subscribe, unsubscribe]);

  const filtered = calls.filter((c) => {
    const matchSearch = !search ||
      c.contactName.toLowerCase().includes(search.toLowerCase()) ||
      c.contactPhone.includes(search);
    const matchOutcome = filterOutcome === 'all' || c.outcome === filterOutcome;
    return matchSearch && matchOutcome;
  });

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await deleteCall(id);
    } catch {} finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Call Log">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Call Log">
      <p className="text-sm text-text-muted mb-6">Complete history of all cold calls</p>

      <div className="rounded-2xl border border-border-subtle bg-bg-card">
        <div className="p-4 border-b border-border-subtle flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or phone..."
              className="w-full rounded-xl border border-border-subtle bg-bg-app pl-9 pr-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setFilterOutcome('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterOutcome === 'all' ? 'bg-accent text-white' : 'bg-bg-hover text-text-muted hover:text-text-primary'
              }`}
            >
              All
            </button>
            {outcomes.map((o) => (
              <button
                key={o}
                onClick={() => setFilterOutcome(o)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterOutcome === o ? 'bg-accent text-white' : 'bg-bg-hover text-text-muted hover:text-text-primary'
                }`}
              >
                {outcomeConfig[o].label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-text-muted border-b border-border-subtle">
                <th className="text-left p-4 font-medium">Date</th>
                <th className="text-left p-4 font-medium">Contact</th>
                <th className="text-left p-4 font-medium">Phone</th>
                <th className="text-left p-4 font-medium">Outcome</th>
                <th className="text-left p-4 font-medium hidden md:table-cell">Duration</th>
                <th className="text-left p-4 font-medium hidden lg:table-cell">Notes</th>
                <th className="text-right p-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-text-muted">
                    {calls.length === 0 ? 'No calls logged yet' : 'No calls match your search'}
                  </td>
                </tr>
              )}
              {filtered.map((call) => {
                const cfg = outcomeConfig[call.outcome];
                const Icon = cfg.icon;
                return (
                  <tr key={call.id} className="border-b border-border-subtle last:border-0 hover:bg-bg-hover/50 transition-colors">
                    <td className="p-4 text-text-primary whitespace-nowrap">
                      {format(parseISO(call.timestamp), 'MMM d, h:mm a')}
                    </td>
                    <td className="p-4 text-text-primary font-medium">{call.contactName}</td>
                    <td className="p-4 text-text-muted">{call.contactPhone}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium ${cfg.color}`}>
                        <Icon size={12} />
                        {cfg.label}
                      </span>
                    </td>
                    <td className="p-4 text-text-muted text-sm hidden md:table-cell">
                      {call.duration ? `${call.duration} min` : '-'}
                    </td>
                    <td className="p-4 text-text-muted text-xs hidden lg:table-cell max-w-[250px] truncate">
                      {call.notes || '-'}
                    </td>
                    <td className="p-4 text-right">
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

        <div className="p-4 border-t border-border-subtle text-xs text-text-muted">
          Showing {filtered.length} of {calls.length} calls
        </div>
      </div>
    </PageWrapper>
  );
};
