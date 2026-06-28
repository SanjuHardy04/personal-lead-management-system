import { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, FileText, AlertTriangle } from 'lucide-react';
import { useColdCallLeadsStore } from '../../store/coldCallLeadsStore';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const BulkImportModal = ({ open, onClose }: Props) => {
  const { leads, bulkImport } = useColdCallLeadsStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<{ name: string; phone: string; city: string }[]>([]);
  const [importing, setImporting] = useState(false);
  const [done, setDone] = useState(false);
  const [importedCount, setImportedCount] = useState(0);
  const [duplicateCount, setDuplicateCount] = useState(0);

  const existingPhones = useMemo(() => new Set(leads.map((l) => l.phone.trim())), [leads]);

  const { newRows, dupCount } = useMemo(() => {
    const dupes = rows.filter((r) => existingPhones.has(r.phone.trim()));
    const newLeads = rows.filter((r) => !existingPhones.has(r.phone.trim()));
    return { newRows: newLeads, dupCount: dupes.length };
  }, [rows, existingPhones]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const lines = text.split('\n').filter(Boolean);
      const parsed: { name: string; phone: string; city: string }[] = [];
      for (const line of lines) {
        const parts = line.split(',').map((s) => s.trim().replace(/^"|"$/g, ''));
        if (parts.length >= 2) {
          parsed.push({
            name: parts[0],
            phone: parts[1],
            city: parts[2] || 'Unknown',
          });
        }
      }
      setRows(parsed);
      setImportedCount(0);
      setDuplicateCount(0);
      setDone(false);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (newRows.length === 0) return;
    setImporting(true);
    try {
      await bulkImport(newRows);
      setImportedCount(newRows.length);
      setDuplicateCount(dupCount);
      setDone(true);
    } catch {} finally {
      setImporting(false);
    }
  };

  const reset = () => {
    setRows([]);
    setDone(false);
    setImportedCount(0);
    setDuplicateCount(0);
    if (fileRef.current) fileRef.current.value = '';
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
            className="w-full max-w-lg rounded-2xl border border-border-subtle bg-bg-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-text-primary">Import Leads</h3>
              <button onClick={onClose} className="p-1 text-text-muted hover:text-text-primary transition-colors">
                <X size={20} />
              </button>
            </div>

            <p className="text-xs text-text-muted mb-4">
              CSV format: <code className="text-accent">name,phone,city</code> (one per line)
            </p>

            {!done ? (
              <>
                <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-subtle bg-bg-app p-6 cursor-pointer hover:border-accent/50 transition-colors">
                  <Upload size={24} className="text-text-muted" />
                  <span className="text-sm text-text-muted">
                    {rows.length > 0 ? `${rows.length} leads parsed` : 'Click to select CSV'}
                  </span>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFile}
                    className="hidden"
                  />
                </label>

                {rows.length > 0 && (
                  <>
                    {/* Duplicate info */}
                    {dupCount > 0 && (
                      <div className="mt-3 flex items-center gap-2 rounded-xl bg-yellow-500/10 px-3 py-2">
                        <AlertTriangle size={14} className="text-yellow-500 shrink-0" />
                        <p className="text-xs text-yellow-600 font-medium">
                          {dupCount} duplicate{dupCount > 1 ? 's' : ''} found — will be skipped
                          {newRows.length > 0 && ` (${newRows.length} new lead${newRows.length > 1 ? 's' : ''} to import)`}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 max-h-[200px] overflow-y-auto custom-scrollbar">
                      <div className="text-xs text-text-muted mb-2">Preview:</div>
                      {rows.slice(0, 10).map((r, i) => {
                        const isDup = existingPhones.has(r.phone.trim());
                        return (
                          <div key={i} className={`flex items-center gap-2 py-1 border-b border-border-subtle text-xs ${isDup ? 'text-text-muted line-through' : 'text-text-primary'}`}>
                            <FileText size={12} className="shrink-0 text-text-muted" />
                            <span className="truncate">{r.name}</span>
                            <span className="text-text-muted">{r.phone}</span>
                            <span className="text-text-muted ml-auto">{r.city}</span>
                            {isDup && <span className="text-yellow-500 text-[9px] uppercase">Dup</span>}
                          </div>
                        );
                      })}
                      {rows.length > 10 && (
                        <p className="text-xs text-text-muted mt-1">...and {rows.length - 10} more</p>
                      )}
                    </div>
                  </>
                )}

                <div className="flex gap-2 mt-4">
                  {rows.length > 0 && (
                    <>
                      <button onClick={reset} className="flex-1 rounded-xl border border-border-subtle px-4 py-2 text-sm text-text-muted hover:text-text-primary transition-colors">
                        Reset
                      </button>
                      <button
                        onClick={handleImport}
                        disabled={importing || newRows.length === 0}
                        className="flex-1 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent/90 transition-colors disabled:opacity-50"
                      >
                        {importing
                          ? 'Importing...'
                          : newRows.length === 0
                            ? 'All Duplicates'
                            : `Import ${newRows.length} Lead${newRows.length > 1 ? 's' : ''}`}
                      </button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-3">
                  <FileText size={24} className="text-green-500" />
                </div>
                <p className="text-text-primary font-medium">Import Complete</p>
                <p className="text-xs text-text-muted mt-1">
                  {importedCount} lead{importedCount > 1 ? 's' : ''} imported
                  {duplicateCount > 0 && ` (${duplicateCount} skipped as duplicate${duplicateCount > 1 ? 's' : ''})`}
                </p>
                <button
                  onClick={() => { reset(); onClose(); }}
                  className="mt-4 rounded-xl bg-accent px-6 py-2 text-sm font-medium text-white hover:bg-accent/90 transition-colors"
                >
                  Done
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
