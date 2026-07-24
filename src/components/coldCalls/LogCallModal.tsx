import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb, MessageCircle } from 'lucide-react';
import { useColdCallsStore } from '../../store/coldCallsStore';
import { useColdCallLeadsStore } from '../../store/coldCallLeadsStore';
import { CallOutcome, RejectionType, ColdCall, REJECTION_LABELS, REJECTION_LESSONS, REJECTION_SCRIPTS } from '../../types/coldCalls';

const outcomes: { value: CallOutcome; label: string }[] = [
  { value: 'connected', label: 'Connected' },
  { value: 'no_answer', label: 'No Answer' },
  { value: 'follow_up', label: 'Follow Up' },
  { value: 'not_interested', label: 'Not Interested' },
];

const rejectionReasons: { value: RejectionType; label: string; emoji: string }[] = [
  { value: 'no_need', label: "Don't need website", emoji: '🏠' },
  { value: 'no_budget', label: 'No budget', emoji: '💰' },
  { value: 'email_brushoff', label: 'Send me an email', emoji: '📧' },
  { value: 'gatekeeper_block', label: "Don't call again", emoji: '🚫' },
  { value: 'custom', label: 'Custom...', emoji: '✏️' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  leadId?: string;
  leadName?: string;
  leadPhone?: string;
  editCall?: ColdCall;
}

export const LogCallModal = ({ open, onClose, leadId, leadName, leadPhone, editCall }: Props) => {
  const { addCall, updateCall } = useColdCallsStore();
  const { markLead } = useColdCallLeadsStore();
  const [contactName, setContactName] = useState(leadName || '');
  const [contactPhone, setContactPhone] = useState(leadPhone || '');
  const [outcome, setOutcome] = useState<CallOutcome>('no_answer');
  const [durationMin, setDurationMin] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [rejectionType, setRejectionType] = useState<RejectionType>('no_need');
  const [customReason, setCustomReason] = useState('');
  const [lessonNote, setLessonNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editCall) {
      setContactName(editCall.contactName);
      setContactPhone(editCall.contactPhone);
      setOutcome(editCall.outcome);
      setDurationMin(editCall.duration ? String(editCall.duration) : '');
      setNotes(editCall.notes || '');
      setRejectionType(editCall.rejectionData?.reasonType || 'no_need');
      setCustomReason(editCall.rejectionData?.customReason || '');
      setLessonNote(editCall.rejectionData?.note || '');
    } else if (leadName || leadPhone) {
      if (leadName) setContactName(leadName);
      if (leadPhone) setContactPhone(leadPhone);
    } else {
      setRejectionType('no_need');
      setCustomReason('');
      setLessonNote('');
    }
  }, [open, editCall, leadName, leadPhone]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const duration = durationMin ? Math.round(Number(durationMin)) : null;
      const rejectionData = outcome === 'not_interested' ? {
        reasonType: rejectionType,
        ...(rejectionType === 'custom' && customReason.trim() ? { customReason: customReason.trim() } : {}),
        lessonTip: lessonNote.trim() || REJECTION_LESSONS[rejectionType],
        ...(lessonNote.trim() ? { note: lessonNote.trim() } : {}),
      } : null;
      if (editCall) {
        await updateCall(editCall.id, {
          contactName: contactName.trim(),
          contactPhone: contactPhone.trim(),
          outcome,
          duration,
          notes: notes.trim() || null,
          ...(rejectionData ? { rejectionData } : {}),
        });
      } else {
        await addCall({
          contactName: contactName.trim(),
          contactPhone: contactPhone.trim(),
          outcome,
          duration,
          notes: notes.trim() || null,
          ...(rejectionData ? { rejectionData } : {}),
        });
        if (leadId) {
          await markLead(leadId, outcome, duration, notes.trim() || undefined);
        }
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save call');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-border-subtle bg-bg-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-text-primary">{editCall ? 'Edit Call' : 'Log Call'}</h3>
              <button onClick={onClose} className="p-1 text-text-muted hover:text-text-primary transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-text-muted mb-1">Contact Name</label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-border-subtle bg-bg-app px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  required
                  className="w-full rounded-xl border border-border-subtle bg-bg-app px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="+91 98765 43210"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Outcome</label>
                <div className="grid grid-cols-2 gap-2">
                  {outcomes.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => setOutcome(o.value)}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                        outcome === o.value
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-border-subtle text-text-muted hover:border-accent/50'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Duration (minutes, optional)</label>
                <input
                  type="number"
                  min={0}
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-bg-app px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="5"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1">Notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-border-subtle bg-bg-app px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                  placeholder="Any details..."
                />
              </div>

              {outcome === 'not_interested' && (
                <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Lightbulb size={14} className="text-orange-500" />
                    <span className="text-xs font-semibold text-text-primary">Why did they say no? (Learn from it)</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {rejectionReasons.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setRejectionType(r.value)}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors text-left ${
                          rejectionType === r.value
                            ? 'border-accent bg-accent/10 text-accent'
                            : 'border-border-subtle text-text-muted hover:border-accent/50'
                        }`}
                      >
                        <span>{r.emoji}</span>
                        <span>{r.label}</span>
                      </button>
                    ))}
                  </div>
                  {rejectionType === 'custom' && (
                    <input
                      type="text"
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      placeholder="Type your custom reason..."
                      className="w-full rounded-lg border border-border-subtle bg-bg-app px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  )}
                  <div className="rounded-lg bg-bg-app p-3">
                    <p className="text-[11px] text-text-muted mb-1">💡 Lesson</p>
                    <p className="text-xs text-text-primary leading-relaxed">
                      {rejectionType === 'custom'
                        ? 'Analyze what triggered this rejection. Write a counter-script.'
                        : REJECTION_SCRIPTS[rejectionType]}
                    </p>
                  </div>
                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">Your lesson learned (optional)</label>
                    <textarea
                      value={lessonNote}
                      onChange={(e) => setLessonNote(e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border border-border-subtle bg-bg-app px-3 py-2 text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                      placeholder="What will you do differently next time?"
                    />
                  </div>
                </div>
              )}

              {errorMsg && (
                <p className="text-xs text-danger text-center">{errorMsg}</p>
              )}
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : editCall ? 'Update Call' : 'Log Call'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
