import { useEffect, useState, useCallback, useRef } from 'react';
import { Search, Trash2, AlertTriangle, CalendarClock, ExternalLink, MessageCircle } from 'lucide-react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useColdCallLeadsStore } from '../store/coldCallLeadsStore';
import { useColdCallsStore } from '../store/coldCallsStore';
import { ColdCallLeadStatus } from '../types/coldCallLeads';
import { getPhoneLink, getWhatsAppLink } from '../utils/phoneUtils';

const statusConfig: Record<ColdCallLeadStatus, { color: string; label: string }> = {
  pending: { color: 'text-blue-500', label: 'Pending' },
  retry: { color: 'text-yellow-500', label: 'Retry' },
  called: { color: 'text-green-500', label: 'Called' },
  dead: { color: 'text-red-500', label: 'Dead' },
};

const statuses = Object.keys(statusConfig) as ColdCallLeadStatus[];

export const ColdCallLeads = () => {
  const { leads, subscribe, unsubscribe_all, deleteLead, loading } = useColdCallLeadsStore();
  const dailyTarget = useColdCallsStore((s) => s.targets.daily || 25);
  const [deleting, setDeleting] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<ColdCallLeadStatus | 'all'>('all');
  const selectAllRef = useRef<HTMLInputElement>(null);
  const [showRangeForm, setShowRangeForm] = useState(false);
  const [rangeFrom, setRangeFrom] = useState('');
  const [rangeTo, setRangeTo] = useState('');

  useEffect(() => {
    subscribe();
    return () => unsubscribe_all();
  }, [subscribe, unsubscribe_all]);

  const activeLeads = leads.filter((l) => !l.archived && (l.status === 'pending' || l.status === 'retry'));
  const totalDays = dailyTarget > 0 ? Math.floor(activeLeads.length / dailyTarget) : 0;

  const sorted = [...leads]
    .filter((l) => !l.archived)
    .sort((a, b) =>
      (a.addedAt || '').localeCompare(b.addedAt || '') || a.id.localeCompare(b.id)
    );

  const filtered = sorted.filter((l) => {
    const matchSearch = !search ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.includes(search);
    const matchStatus = filterStatus === 'all' || l.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const allSelected = filtered.length > 0 && filtered.every((l) => selectedIds.has(l.id));
  const someSelected = filtered.some((l) => selectedIds.has(l.id));

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected && !allSelected;
    }
  }, [someSelected, allSelected]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) => {
      if (allSelected) {
        const next = new Set(prev);
        filtered.forEach((l) => next.delete(l.id));
        return next;
      }
      const next = new Set(prev);
      filtered.forEach((l) => next.add(l.id));
      return next;
    });
  };

  const handleDelete = useCallback(async (id: string) => {
    setDeleting((prev) => new Set(prev).add(id));
    try {
      await deleteLead(id);
    } catch {} finally {
      setDeleting((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, [deleteLead]);

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    const confirmMsg = `Delete ${selectedIds.size} selected lead${selectedIds.size > 1 ? 's' : ''}?`;
    if (!window.confirm(confirmMsg)) return;
    setDeleting(new Set(selectedIds));
    try {
      await Promise.all(Array.from(selectedIds).map((id) => deleteLead(id)));
    } catch {} finally {
      setDeleting(new Set());
      setSelectedIds(new Set());
    }
  };

  const handleRangeDelete = async () => {
    const from = parseInt(rangeFrom, 10);
    const to = rangeTo.trim() ? parseInt(rangeTo, 10) : filtered.length;
    if (!from || from < 1 || to < from || to > filtered.length) return;
    const targets = filtered.slice(from - 1, to);
    const msg = `Delete ${targets.length} lead${targets.length > 1 ? 's' : ''} (#${from}–${to})?`;
    if (!window.confirm(msg)) return;
    const ids = new Set(targets.map((l) => l.id));
    setDeleting(ids);
    try {
      await Promise.all(targets.map((l) => deleteLead(l.id)));
    } catch {} finally {
      setDeleting(new Set());
      setShowRangeForm(false);
      setRangeFrom('');
      setRangeTo('');
    }
  };

  if (loading) {
    return (
      <PageWrapper title="Cold Call Leads">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="h-8 w-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Cold Call Leads">
      {/* Pool Overview */}
      <div className="rounded-2xl border border-border-subtle bg-bg-card p-5 mb-5">
        <div className="flex items-center gap-2 mb-3">
          <CalendarClock size={16} className="text-accent" />
          <h3 className="text-sm font-bold text-text-primary">Pool Overview</h3>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-muted mb-0.5">Total Active</p>
            <p className="text-lg font-bold text-text-primary">{activeLeads.length}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-muted mb-0.5">Daily Target</p>
            <p className="text-lg font-bold text-text-primary">{dailyTarget}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-text-muted mb-0.5">Days Remaining</p>
            <p className={`text-lg font-bold ${totalDays <= 5 ? 'text-danger' : totalDays <= 10 ? 'text-yellow-500' : 'text-text-primary'}`}>
              {totalDays}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2 rounded-full bg-bg-hover mb-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              totalDays <= 5 ? 'bg-danger' : totalDays <= 10 ? 'bg-yellow-500' : 'bg-accent'
            }`}
            style={{ width: `${Math.min(100, (totalDays / 30) * 100)}%` }}
          />
        </div>
        <p className="text-[10px] text-text-muted">{totalDays} / 30 days</p>

        {/* Warnings */}
        {totalDays <= 5 && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-danger/10 px-3 py-2">
            <AlertTriangle size={14} className="text-danger shrink-0" />
            <p className="text-xs text-danger font-medium">
              Only {totalDays} day{totalDays !== 1 ? 's' : ''} of leads remaining!
              Bulk import more leads to avoid running out.
            </p>
          </div>
        )}
        {totalDays > 5 && totalDays <= 10 && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-yellow-500/10 px-3 py-2">
            <AlertTriangle size={14} className="text-yellow-500 shrink-0" />
            <p className="text-xs text-yellow-600 font-medium">
              Only {totalDays} day{totalDays !== 1 ? 's' : ''} of leads left. Consider importing more soon.
            </p>
          </div>
        )}
      </div>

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
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterStatus === 'all' ? 'bg-accent text-white' : 'bg-bg-hover text-text-muted hover:text-text-primary'
              }`}
            >
              All
            </button>
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterStatus === s ? 'bg-accent text-white' : 'bg-bg-hover text-text-muted hover:text-text-primary'
                }`}
              >
                {statusConfig[s].label}
              </button>
            ))}
            {someSelected && (
              <button
                onClick={handleBulkDelete}
                disabled={deleting.size > 0}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-danger/10 text-danger hover:bg-danger/20 transition-colors disabled:opacity-50"
              >
                <Trash2 size={12} />
                Delete {selectedIds.size > 1 ? `(${selectedIds.size})` : ''}
              </button>
            )}
            <button
              onClick={() => setShowRangeForm(!showRangeForm)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                showRangeForm ? 'bg-accent text-white' : 'bg-bg-hover text-text-muted hover:text-text-primary'
              }`}
            >
              Range
            </button>
          </div>
        </div>

        {showRangeForm && (
          <div className="px-4 pb-4 flex items-end gap-2 border-b border-border-subtle">
            <div>
              <label className="block text-[10px] text-text-muted mb-1">From #</label>
              <input
                type="number" min={1} max={filtered.length}
                value={rangeFrom} onChange={(e) => setRangeFrom(e.target.value)}
                className="w-20 rounded-lg border border-border-subtle bg-bg-app px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder="1"
              />
            </div>
            <div>
              <label className="block text-[10px] text-text-muted mb-1">To #</label>
              <input
                type="number" min={1} max={filtered.length}
                value={rangeTo} onChange={(e) => setRangeTo(e.target.value)}
                className="w-20 rounded-lg border border-border-subtle bg-bg-app px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder={String(filtered.length)}
              />
            </div>
            <span className="text-[10px] text-text-muted pb-1.5">
              {filtered.length} total · {rangeFrom && parseInt(rangeFrom) > 0
                ? `#${rangeFrom}${rangeTo ? `–${rangeTo}` : `–${filtered.length}`} = ${Math.min(
                    (parseInt(rangeTo || String(filtered.length), 10) || filtered.length) -
                      parseInt(rangeFrom, 10) + 1,
                    filtered.length - parseInt(rangeFrom, 10) + 1
                  )} leads`
                : ''}
            </span>
            <button
              onClick={handleRangeDelete}
              disabled={deleting.size > 0 || !rangeFrom || parseInt(rangeFrom, 10) < 1}
              className="rounded-lg bg-danger px-3 py-1.5 text-xs font-medium text-white hover:bg-danger/90 transition-colors disabled:opacity-50"
            >
              Delete Range
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-text-muted border-b border-border-subtle">
                <th className="text-left p-4 font-medium w-6">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="accent-accent cursor-pointer"
                  />
                </th>
                <th className="text-left p-4 font-medium w-6">#</th>
                <th className="text-left p-4 font-medium">Name</th>
                <th className="text-left p-4 font-medium">Phone</th>
                <th className="text-left p-4 font-medium hidden sm:table-cell">City</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-left p-4 font-medium hidden sm:table-cell">Calls</th>
                <th className="text-left p-4 font-medium hidden md:table-cell">Duration</th>
                <th className="text-left p-4 font-medium hidden md:table-cell">Added</th>
                <th className="text-right p-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-text-muted">
                    {leads.length === 0 ? 'No cold call leads yet' : 'No leads match your search'}
                  </td>
                </tr>
              )}
              {filtered.map((lead, idx) => {
                const cfg = statusConfig[lead.status];
                return (
                  <tr key={lead.id} className="border-b border-border-subtle last:border-0 hover:bg-bg-hover/50 transition-colors">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(lead.id)}
                        onChange={() => toggleSelect(lead.id)}
                        className="accent-accent cursor-pointer"
                      />
                    </td>
                    <td className="p-4 text-text-muted text-xs">{idx + 1}</td>
                    <td className="p-4 text-text-primary font-medium">{lead.name}</td>
                    <td className="p-4 text-text-muted">{lead.phone}</td>
                    <td className="p-4 text-text-muted text-xs hidden sm:table-cell">{lead.city}</td>
                    <td className="p-4">
                      <span className={`text-[10px] font-medium uppercase ${cfg.color}`}>{cfg.label}</span>
                    </td>
                    <td className="p-4 text-text-muted text-xs hidden sm:table-cell">{lead.callCount || 0}</td>
                    <td className="p-4 text-text-muted text-xs hidden md:table-cell">
                      {lead.totalDuration ? `${lead.totalDuration}m` : '-'}
                    </td>
                    <td className="p-4 text-text-muted text-xs hidden md:table-cell">
                      {lead.addedAt ? new Date(lead.addedAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="p-4 text-right flex items-center justify-end gap-1">
                      {getPhoneLink(lead.phone) && (
                        <a
                          href={getPhoneLink(lead.phone)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-text-muted hover:text-accent rounded-lg transition-colors inline-flex items-center"
                          title={`Call ${lead.phone}`}
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                      {getWhatsAppLink(lead.phone) && (
                        <a
                          href={getWhatsAppLink(lead.phone)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-green-500 hover:text-green-400 rounded-lg transition-colors inline-flex items-center"
                          title={`WhatsApp ${lead.phone}`}
                        >
                          <MessageCircle size={14} />
                        </a>
                      )}
                      <button
                        onClick={() => handleDelete(lead.id)}
                        disabled={deleting.has(lead.id)}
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
          <span>Showing {filtered.length} of {leads.length} leads</span>
          {selectedIds.size > 0 && (
            <span className="text-text-primary font-medium">{selectedIds.size} selected</span>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};
