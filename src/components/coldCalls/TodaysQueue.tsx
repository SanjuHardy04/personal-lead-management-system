import { useState, useMemo } from 'react';
import { Phone, PhoneOff, CheckCircle2, Play, Upload, UserPlus, Trash2, Undo2, MessageCircle, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { useColdCallLeadsStore } from '../../store/coldCallLeadsStore';
import { ColdCallLead } from '../../types/coldCallLeads';
import { getPhoneLink, getWhatsAppLink } from '../../utils/phoneUtils';
import { BulkImportModal } from './BulkImportModal';

interface Props {
  onCallLead: (lead: ColdCallLead) => void;
}

const statusIcon = (status: string) => {
  if (status === 'called' || status === 'dead') return <CheckCircle2 size={14} className="text-green-500" />;
  if (status === 'retry') return <PhoneOff size={14} className="text-yellow-500" />;
  return null;
};

export const TodaysQueue = ({ onCallLead }: Props) => {
  const { leads, dailyQueue, addLead, deleteLead } = useColdCallLeadsStore();
  const [importOpen, setImportOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addName, setAddName] = useState('');
  const [addPhone, setAddPhone] = useState('');
  const [addCity, setAddCity] = useState('');
  const [adding, setAdding] = useState(false);

  const queueLeads = useMemo(() => {
    return dailyQueue
      .map((id) => leads.find((l) => l.id === id))
      .filter((l): l is ColdCallLead => !!l && !l.archived);
  }, [leads, dailyQueue]);

  const nextPending = useMemo(
    () => queueLeads.find((l) => l.status === 'pending' || l.status === 'retry'),
    [queueLeads]
  );

  const completed = queueLeads.filter((l) => l.status === 'called' || l.status === 'dead').length;

  const handleAddLead = async () => {
    if (!addName.trim() || !addPhone.trim()) return;
    setAdding(true);
    try {
      await addLead({
        name: addName.trim(),
        phone: addPhone.trim(),
        city: addCity.trim() || 'Unknown',
      });
      setAddName('');
      setAddPhone('');
      setAddCity('');
      setShowAddForm(false);
    } catch {} finally {
      setAdding(false);
    }
  };

  return (
    <>
      <div className="rounded-2xl border border-border-subtle bg-bg-card p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-bold text-text-primary">Today's Queue</h3>
            <p className="text-xs text-text-muted">{completed} / {dailyQueue.length} called</p>
          </div>
          <div className="flex items-center gap-2">
            {nextPending && (
              <button
                onClick={() => onCallLead(nextPending)}
                className="flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent/90 transition-colors"
              >
                <Play size={12} />
                Call Next
              </button>
            )}
            <button
              onClick={() => setImportOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-medium text-text-muted hover:text-text-primary hover:border-accent/50 transition-colors"
            >
              <Upload size={12} />
              Import
            </button>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-medium text-text-muted hover:text-text-primary hover:border-accent/50 transition-colors"
            >
              <UserPlus size={12} />
              Add Lead
            </button>
          </div>
        </div>

        {showAddForm && (
          <div className="mb-4 p-3 rounded-xl border border-border-subtle bg-bg-app flex flex-wrap items-end gap-2">
            <input
              type="text" value={addName} onChange={(e) => setAddName(e.target.value)}
              placeholder="Name" required
              className="flex-1 min-w-[140px] rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <input
              type="tel" value={addPhone} onChange={(e) => setAddPhone(e.target.value)}
              placeholder="Phone" required
              className="flex-1 min-w-[120px] rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <input
              type="text" value={addCity} onChange={(e) => setAddCity(e.target.value)}
              placeholder="City"
              className="flex-1 min-w-[100px] rounded-lg border border-border-subtle bg-bg-card px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              onClick={handleAddLead} disabled={adding}
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              {adding ? 'Adding...' : 'Save'}
            </button>
          </div>
        )}

        <div className="overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-bg-card">
              <tr className="text-text-muted border-b border-border-subtle">
                <th className="text-left pb-2 font-medium text-xs w-6">#</th>
                <th className="text-left pb-2 font-medium text-xs w-8"></th>
                <th className="text-left pb-2 font-medium text-xs">Name</th>
                <th className="text-left pb-2 font-medium text-xs hidden sm:table-cell">Phone</th>
                <th className="text-left pb-2 font-medium text-xs hidden md:table-cell">City</th>
                <th className="text-left pb-2 font-medium text-xs">Status</th>
                <th className="text-left pb-2 font-medium text-xs hidden sm:table-cell">Calls</th>
                <th className="text-right pb-2 font-medium text-xs">Actions</th>
              </tr>
            </thead>
            <tbody>
              {queueLeads.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-text-muted text-xs">
                    No leads in queue. Import or add leads first.
                  </td>
                </tr>
              )}
              {queueLeads.map((lead, idx) => {
                const canCall = lead.status === 'pending' || lead.status === 'retry';
                return (
                  <tr key={lead.id} className="border-b border-border-subtle last:border-0">
                    <td className="py-2.5 text-text-muted text-xs">{idx + 1}</td>
                    <td className="py-2.5">{statusIcon(lead.status)}</td>
                    <td className="py-2.5 text-text-primary text-sm">{lead.name}</td>
                    <td className="py-2.5 text-text-muted text-xs hidden sm:table-cell">{lead.phone}</td>
                    <td className="py-2.5 text-text-muted text-xs hidden md:table-cell">{lead.city}</td>
                    <td className="py-2.5">
                      <span className={`text-[10px] font-medium uppercase ${
                        lead.status === 'pending' ? 'text-blue-500' :
                        lead.status === 'retry' ? 'text-yellow-500' :
                        lead.status === 'dead' ? 'text-red-500' : 'text-green-500'
                      }`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-text-muted text-xs hidden sm:table-cell">
                      {lead.callCount > 0 ? `${lead.callCount} (${lead.totalDuration}m)` : '-'}
                    </td>
                    <td className="py-2.5 text-right flex items-center justify-end gap-1">
                      {canCall && (
                        <button
                          onClick={() => onCallLead(lead)}
                          className="p-1.5 text-accent hover:bg-accent/10 rounded-lg transition-colors"
                          title={`Log call for ${lead.name}`}
                        >
                          <Phone size={14} />
                        </button>
                      )}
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
                        onClick={() => {
                          const leadName = lead.name;
                          deleteLead(lead.id);
                          toast(
                            (t) => (
                              <div className="flex items-center gap-3 text-sm">
                                <span>Archived {leadName}</span>
                                <button
                                  onClick={() => {
                                    useColdCallLeadsStore.getState().restoreLead(lead.id);
                                    toast.dismiss(t.id);
                                  }}
                                  className="flex items-center gap-1 rounded-lg bg-accent px-2.5 py-1 text-xs font-medium text-white hover:bg-accent/90 transition-colors"
                                >
                                  <Undo2 size={12} />
                                  Undo
                                </button>
                              </div>
                            ),
                            { duration: 5000 }
                          );
                        }}
                        className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title={`Archive ${lead.name}`}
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

      <BulkImportModal open={importOpen} onClose={() => setImportOpen(false)} />
    </>
  );
};
