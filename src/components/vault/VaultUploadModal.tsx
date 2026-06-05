// FILE: src/components/vault/VaultUploadModal.tsx
import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X, UploadCloud, FileText, Image, File,
  CheckCircle2, AlertTriangle, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useLeadsStore } from '../../store/leadsStore';
import { VAULT_MAX_BYTES, formatFileSize } from '../../utils/vaultUtils';
import { Button } from '../ui/Button';

const ACCEPTED = '.pdf,.png,.jpg,.jpeg,.svg,.doc,.docx,.txt';
const ACCEPTED_MIME = [
  'application/pdf',
  'image/png', 'image/jpeg', 'image/svg+xml', 'image/gif', 'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  leadId: string;
}

type UploadState = 'idle' | 'uploading' | 'done' | 'error';

const FileIcon: React.FC<{ mimeType: string; size?: number }> = ({ mimeType, size = 28 }) => {
  if (mimeType === 'application/pdf')   return <FileText size={size} className="text-red-400" />;
  if (mimeType.startsWith('image/'))    return <Image    size={size} className="text-blue-400" />;
  return <File size={size} className="text-indigo-400" />;
};

export const VaultUploadModal: React.FC<Props> = ({ isOpen, onClose, leadId }) => {
  const uploadVaultFile = useLeadsStore(s => s.uploadVaultFile);

  const [file,        setFile]        = useState<File | null>(null);
  const [dragOver,   setDragOver]    = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [errorMsg,   setErrorMsg]    = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setFile(null);
    setUploadState('idle');
    setErrorMsg('');
  };

  const handleClose = () => { reset(); onClose(); };

  const validateAndSet = (f: File) => {
    setErrorMsg('');
    if (!ACCEPTED_MIME.includes(f.type)) {
      setErrorMsg(`File type not supported. Allowed: PDF, images, Word docs, TXT.`);
      return;
    }
    if (f.size > VAULT_MAX_BYTES) {
      setErrorMsg(`File too large (${formatFileSize(f.size)}). Max allowed: ${formatFileSize(VAULT_MAX_BYTES)}.`);
      return;
    }
    setFile(f);
    setUploadState('idle');
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) validateAndSet(e.target.files[0]);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.[0]) validateAndSet(e.dataTransfer.files[0]);
  }, []);

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragOver(true); };
  const onDragLeave = () => setDragOver(false);

  const handleUpload = async () => {
    if (!file) return;
    setUploadState('uploading');
    try {
      await uploadVaultFile(leadId, file);
      setUploadState('done');
      toast.success(`"${file.name}" added to vault!`);
      setTimeout(handleClose, 1200);
    } catch (err: any) {
      setUploadState('error');
      setErrorMsg(err?.message || 'Upload failed. Please try again.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1,    opacity: 1, y: 0  }}
              exit={  { scale: 0.95, opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="w-full max-w-md pointer-events-auto rounded-2xl border border-white/10 bg-bg-card shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-accent/10 text-accent">
                    <UploadCloud size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-text-primary">
                      Upload to Vault
                    </h3>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-tighter">
                      Secure • Private • Instant
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Drop Zone — hidden once a file is chosen */}
                {!file && (
                  <div
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onClick={() => inputRef.current?.click()}
                    className={`
                      cursor-pointer rounded-2xl border-2 border-dashed p-10
                      flex flex-col items-center justify-center gap-3 text-center
                      transition-all duration-200 select-none
                      ${dragOver
                        ? 'border-accent bg-accent/10 scale-[1.01]'
                        : 'border-white/10 bg-white/[0.02] hover:border-accent/50 hover:bg-white/[0.04]'}
                    `}
                  >
                    <div className={`p-4 rounded-2xl transition-colors ${dragOver ? 'bg-accent/20 text-accent' : 'bg-white/5 text-text-muted'}`}>
                      <UploadCloud size={32} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-text-primary">
                        {dragOver ? 'Release to upload' : 'Drop file here'}
                      </p>
                      <p className="text-xs text-text-muted mt-1">
                        or <span className="text-accent font-bold">click to browse</span>
                      </p>
                    </div>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">
                      PDF · PNG · JPG · SVG · DOC · TXT
                    </p>
                  </div>
                )}

                {/* Hidden file input */}
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPTED}
                  className="hidden"
                  onChange={onInputChange}
                />

                {/* File preview card */}
                {file && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/10"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/5">
                      <FileIcon mimeType={file.type} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-text-primary truncate">{file.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-black text-text-muted uppercase">
                          {formatFileSize(file.size)}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-white/10" />
                        <span className="text-[10px] font-black text-accent uppercase tracking-widest">
                          {file.type.split('/')[1]?.toUpperCase() || 'FILE'}
                        </span>

                        {/* Size bar */}
                        <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-accent transition-all"
                            style={{ width: `${Math.min((file.size / VAULT_MAX_BYTES) * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {uploadState === 'idle' && (
                      <button
                        onClick={reset}
                        className="p-1.5 rounded-lg text-text-muted hover:bg-white/5 hover:text-danger transition-colors shrink-0"
                      >
                        <X size={16} />
                      </button>
                    )}
                    {uploadState === 'uploading' && (
                      <Loader2 size={20} className="text-accent animate-spin shrink-0" />
                    )}
                    {uploadState === 'done' && (
                      <CheckCircle2 size={20} className="text-success shrink-0" />
                    )}
                  </motion.div>
                )}

                {/* Error message */}
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-2 p-3 rounded-xl bg-danger/10 border border-danger/20"
                  >
                    <AlertTriangle size={14} className="text-danger shrink-0 mt-0.5" />
                    <p className="text-xs text-danger font-bold">{errorMsg}</p>
                  </motion.div>
                )}

                {/* Size limit note */}
                <p className="text-[10px] text-text-muted text-center font-bold uppercase tracking-widest">
                  Max size: {formatFileSize(VAULT_MAX_BYTES)} · Files stored securely in your database
                </p>
              </div>

              {/* Footer actions */}
              <div className="flex gap-3 px-6 pb-6">
                <Button
                  variant="outline"
                  className="flex-1 border-white/10 text-text-muted hover:bg-white/5"
                  onClick={handleClose}
                  disabled={uploadState === 'uploading'}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-accent hover:bg-accent/90 gap-2"
                  onClick={handleUpload}
                  disabled={!file || uploadState === 'uploading' || uploadState === 'done'}
                >
                  {uploadState === 'uploading' ? (
                    <><Loader2 size={15} className="animate-spin" /> Uploading…</>
                  ) : uploadState === 'done' ? (
                    <><CheckCircle2 size={15} /> Saved!</>
                  ) : (
                    <><UploadCloud size={15} /> Upload to Vault</>
                  )}
                </Button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
