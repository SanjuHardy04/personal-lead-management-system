import { useEffect, useState, useMemo } from 'react';
import { PhoneCall, XCircle, ArrowRight, PhoneOff, Trash2, Search, ArrowUpDown, ChevronLeft, ChevronRight, ExternalLink, MessageCircle, Lightbulb, Pencil } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useColdCallsStore } from '../store/coldCallsStore';
import { ColdCall, CallOutcome, REJECTION_LABELS } from '../types/coldCalls';
import { format, parseISO, subDays } from 'date-fns';
import { getPhoneLink, getWhatsAppLink } from '../utils/phoneUtils';
import { LogCallModal } from '../components/coldCalls/LogCallModal';

const outcomeConfig: Record<CallOutcome, { icon: typeof PhoneCall; color: string; label: string }> = {
  connected: { icon: PhoneCall, color: 'text-green-500', label: 'Connected' },
  no_answer: { icon: PhoneOff, color: 'text-orange-500', label: 'No Answer' },
  follow_up: { icon: ArrowRight, color: 'text-blue-500', label: 'Follow Up' },
  not_interested: { icon: XCircle, color: 'text-red-500', label: 'Not Interested' },
};

const outcomes = Object.keys(outcomeConfig) as CallOutcome[];

type SortKey = 'timestamp' | 'contactName' | 'outcome' | 'duration';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 50;

const sortByKey = (key: SortKey, dir: SortDir) => (a: ColdCall, b: ColdCall) => {
  let cmp = 0;
  if (key === 'timestamp') cmp = a.timestamp.localeCompare(b.timestamp);
  else if (key === 'contactName') cmp = a.contactName.localeCompare(b.contactName);
  else if (key === 'outcome') cmp = a.outcome.localeCompare(b.outcome);
  else if (key === 'duration') cmp = (a.duration || 0) - (b.duration || 0);
  return dir === 'asc' ? cmp : -cmp;
};

const DateFilterBtn = ({ days, current, label, onClick }: { days: number | null; current: number | null; label: string; onClick: (d: number | null) => void }) => (
  <button
    onClick={() => onClick(days)}
    className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors whitespace-nowrap ${
      current === days ? 'bg-accent text-white' : 'bg-bg-hover text-text-muted hover:text-text-primary'
    }`}
  >
    {label}
  </button>
);

export const CallLog = () => {
  const { calls, subscribe, unsubscribe, deleteCall, loading } = useColdCallsStore();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingCall, setEditingCall] = useState<ColdCall | null>(null);
  const [search, setSearch] = useState('');
  const [filterOutcome, setFilterOutcome] = useState<CallOutcome | 'all'>('all');
  const [dateRange, setDateRange] = useState<number | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(0);

  useEffect(() => {
    subscribe();
    return () => unsubscribe();
  }, [subscribe, unsubscribe]);

  const filtered = useMemo(() => {
    const cutoff = dateRange ? subDays(new Date(), dateRange) : null;

    let result = calls.filter((c) => {
      if (search && !c.contactName.toLowerCase().includes(search.toLowerCase()) && !c.contactPhone.includes(search)) return false;
      if (filterOutcome !== 'all' && c.outcome !== filterOutcome) return false;
      if (cutoff && parseISO(c.timestamp) < cutoff) return false;
      return true;
    });

    result.sort(sortByKey(sortKey, sortDir));
    return result;
  }, [calls, search, filterOutcome, dateRange, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const paged = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const toggleSort = (key: SortKey) => {
    setSortKey((prev) => {
      if (prev === key) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        return prev;
      }
      setSortDir('desc');
      return key;
    });
    setPage(0);
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return <ArrowUpDown size={10} className="opacity-30" />;
    return <ArrowUpDown size={10} className={sortDir === 'asc' ? 'rotate-180' : ''} />;
  };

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
        <div className="p-4 border-b border-border-subtle flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                placeholder="Search by name or phone..."
                className="w-full rounded-xl border border-border-subtle bg-bg-app pl-9 pr-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => { setFilterOutcome('all'); setPage(0); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterOutcome === 'all' ? 'bg-accent text-white' : 'bg-bg-hover text-text-muted hover:text-text-primary'
                }`}
              >
                All
              </button>
              {outcomes.map((o) => (
                <button
                  key={o}
                  onClick={() => { setFilterOutcome(o); setPage(0); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    filterOutcome === o ? 'bg-accent text-white' : 'bg-bg-hover text-text-muted hover:text-text-primary'
                  }`}
                >
                  {outcomeConfig[o].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] text-text-muted mr-1">Date:</span>
            <DateFilterBtn days={null} current={dateRange} label="All Time" onClick={(d) => { setDateRange(d); setPage(0); }} />
            <DateFilterBtn days={7} current={dateRange} label="7 Days" onClick={(d) => { setDateRange(d); setPage(0); }} />
            <DateFilterBtn days={30} current={dateRange} label="30 Days" onClick={(d) => { setDateRange(d); setPage(0); }} />
            <DateFilterBtn days={90} current={dateRange} label="90 Days" onClick={(d) => { setDateRange(d); setPage(0); }} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-text-muted border-b border-border-subtle">
                <th className="text-left p-4 font-medium cursor-pointer select-none hover:text-text-primary transition-colors" onClick={() => toggleSort('timestamp')}>
                  <span className="inline-flex items-center gap-1">Date <SortIcon column="timestamp" /></span>
                </th>
                <th className="text-left p-4 font-medium cursor-pointer select-none hover:text-text-primary transition-colors" onClick={() => toggleSort('contactName')}>
                  <span className="inline-flex items-center gap-1">Contact <SortIcon column="contactName" /></span>
                </th>
                <th className="text-left p-4 font-medium">Phone</th>
                <th className="text-left p-4 font-medium cursor-pointer select-none hover:text-text-primary transition-colors" onClick={() => toggleSort('outcome')}>
                  <span className="inline-flex items-center gap-1">Outcome <SortIcon column="outcome" /></span>
                </th>
                <th className="text-left p-4 font-medium hidden md:table-cell cursor-pointer select-none hover:text-text-primary transition-colors" onClick={() => toggleSort('duration')}>
                  <span className="inline-flex items-center gap-1">Duration <SortIcon column="duration" /></span>
                </th>
                <th className="text-left p-4 font-medium hidden lg:table-cell">Notes</th>
                <th className="text-left p-4 font-medium hidden xl:table-cell">Rejection</th>
                <th className="text-right p-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-text-muted">
                    {calls.length === 0 ? 'No calls logged yet' : 'No calls match your search'}
                  </td>
                </tr>
              )}
              {paged.map((call) => {
                const cfg = outcomeConfig[call.outcome];
                const Icon = cfg.icon;
                return (
                  <tr key={call.id} className="border-b border-border-subtle last:border-0 hover:bg-bg-hover/50 transition-colors">
                    <td className="p-4 text-text-primary whitespace-nowrap text-xs">
                      {format(parseISO(call.timestamp), 'MMM d, h:mm a')}
                    </td>
                    <td className="p-4 text-text-primary font-medium">{call.contactName}</td>
                    <td className="p-4 text-text-muted text-xs">{call.contactPhone}</td>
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
                    <td className="p-4 hidden xl:table-cell">
                      {call.rejectionData ? (
                        <div className="flex items-center gap-1">
                          <Lightbulb size={11} className="text-yellow-500 shrink-0" />
                          <span className="text-xs text-text-muted truncate max-w-[120px] block" title={REJECTION_LABELS[call.rejectionData.reasonType]}>
                            {REJECTION_LABELS[call.rejectionData.reasonType]}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-text-muted">-</span>
                      )}
                    </td>
                    <td className="p-4 text-right flex items-center justify-end gap-1">
                      {getPhoneLink(call.contactPhone) && (
                        <a
                          href={getPhoneLink(call.contactPhone)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-text-muted hover:text-accent rounded-lg transition-colors inline-flex items-center"
                          title={`Call ${call.contactPhone}`}
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                      <button
                        onClick={() => setEditingCall(call)}
                        className="p-1.5 text-text-muted hover:text-accent transition-colors"
                        title="Edit call"
                      >
                        <Pencil size={14} />
                      </button>
                      {getWhatsAppLink(call.contactPhone) && (
                        <a
                          href={getWhatsAppLink(call.contactPhone)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-green-500 hover:text-green-400 rounded-lg transition-colors inline-flex items-center"
                          title={`WhatsApp ${call.contactPhone}`}
                        >
                          <MessageCircle size={14} />
                        </a>
                      )}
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

        <div className="p-4 border-t border-border-subtle text-xs text-text-muted flex items-center justify-between">
          <span>Showing {filtered.length === 0 ? 0 : safePage * PAGE_SIZE + 1}-{Math.min((safePage + 1) * PAGE_SIZE, filtered.length)} of {filtered.length} calls</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
              className="p-1 text-text-muted hover:text-text-primary disabled:opacity-30 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-text-primary font-medium tabular-nums">{safePage + 1} / {pageCount}</span>
            <button
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={safePage >= pageCount - 1}
              className="p-1 text-text-muted hover:text-text-primary disabled:opacity-30 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <LogCallModal
        open={!!editingCall}
        onClose={() => setEditingCall(null)}
        editCall={editingCall ?? undefined}
      />
    </PageWrapper>
  );
};