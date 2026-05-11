// FILE: src/components/portal/DocumentVault.tsx
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText, Download, Shield, Lock,
  Loader2, Image, File, CheckCircle2,
  Calendar, HardDrive,
} from 'lucide-react';
import { PortalDocument } from '../../types';
import { formatDate } from '../../utils/dateHelpers';
import { downloadVaultFile, formatFileSize } from '../../utils/vaultUtils';

interface DocumentVaultProps {
  documents: PortalDocument[];
  accentColor: string;
}

// ── Category config ────────────────────────────────────────────────────────────
const CAT = {
  pdf: {
    label: 'Invoices',
    color: '#EF4444',
    Icon: FileText,
  },
  image: {
    label: 'Design Files',
    color: '#3B82F6',
    Icon: Image,
  },
  doc: {
    label: 'Documents',
    color: '#8B5CF6',
    Icon: File,
  },
} as const;

const TYPE_ORDER: PortalDocument['type'][] = ['pdf', 'image', 'doc'];

// File uploaded within last 7 days → show NEW badge
const isNew = (uploadedAt: string) =>
  Date.now() - new Date(uploadedAt).getTime() < 7 * 24 * 60 * 60 * 1000;

// ── Single file row ────────────────────────────────────────────────────────────
const DocRow: React.FC<{ doc: PortalDocument; index: number }> = ({ doc, index }) => {
  const [dlState, setDlState] = useState<'idle' | 'loading' | 'done'>('idle');
  const cat = CAT[doc.type];

  const handleDownload = async () => {
    if (dlState !== 'idle') return;
    setDlState('loading');
    try {
      let fileName = doc.name;
      if (!fileName.toLowerCase().endsWith('.pdf')) {
        fileName = fileName + '.pdf';
      }
      
      if (doc.isLocalFile || doc.type === 'pdf') {
        console.log('Download Debug:', {
          docId: doc.id,
          docName: fileName,
          mimeType: 'application/pdf',
          type: doc.type
        });
        await downloadVaultFile(doc.id, fileName, 'application/pdf');
      } else {
        const a = Object.assign(document.createElement('a'), {
          href: doc.url,
          download: fileName,
        });
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        await new Promise(r => setTimeout(r, 700));
      }
      setDlState('done');
      setTimeout(() => setDlState('idle'), 2800);
    } catch (error) {
      console.error('Download failed:', error);
      setDlState('idle');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className="relative flex items-center gap-4 px-4 py-3.5 rounded-xl bg-white/[0.025]
                 hover:bg-white/[0.045] transition-colors overflow-hidden"
      style={{ borderLeft: `3px solid ${cat.color}` }}
    >
      {/* Subtle glow on left */}
      <div
        className="absolute left-0 top-0 bottom-0 w-16 pointer-events-none"
        style={{
          background: `linear-gradient(to right, ${cat.color}0D, transparent)`,
        }}
      />

      {/* File icon */}
      <div
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ background: `${cat.color}18`, color: cat.color }}
      >
        <cat.Icon size={19} />
      </div>

      {/* Name + meta */}
      <div className="relative flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-white truncate">{doc.name}</p>
          {isNew(doc.uploadedAt) && (
            <span
              className="shrink-0 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest"
              style={{ background: `${cat.color}22`, color: cat.color }}
            >
              NEW
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="flex items-center gap-1 text-[10px] font-bold text-white/30 uppercase">
            <Calendar size={9} />
            {formatDate(doc.uploadedAt)}
          </span>
          {doc.size != null && (
            <>
              <span className="w-0.5 h-0.5 rounded-full bg-white/15" />
              <span className="text-[10px] font-bold text-white/20 uppercase">
                {formatFileSize(doc.size)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Download button — 3 states */}
      <button
        onClick={handleDownload}
        disabled={dlState !== 'idle'}
        className="relative shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl
                   text-[11px] font-black uppercase tracking-widest overflow-hidden
                   transition-all duration-300 disabled:cursor-default"
        style={{
          background:
            dlState === 'done'
              ? 'rgba(16,185,129,0.15)'
              : `${cat.color}12`,
          color:
            dlState === 'done' ? '#10B981' : cat.color,
          border: `1px solid ${
            dlState === 'done'
              ? 'rgba(16,185,129,0.25)'
              : `${cat.color}28`
          }`,
        }}
      >
        {/* Animated fill bar while loading */}
        {dlState === 'loading' && (
          <motion.div
            className="absolute inset-0"
            style={{ background: cat.color, opacity: 0.12, transformOrigin: 'left' }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 0.88 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
          />
        )}

        <span className="relative flex items-center gap-1.5">
          {dlState === 'idle'    && <><Download     size={13} /> Download</>}
          {dlState === 'loading' && <><Loader2      size={13} className="animate-spin" /> Saving…</>}
          {dlState === 'done'    && <><CheckCircle2 size={13} /> Saved!</>}
        </span>
      </button>
    </motion.div>
  );
};

// ── Main vault component ───────────────────────────────────────────────────────
export const DocumentVault: React.FC<DocumentVaultProps> = ({ documents, accentColor }) => {
  // Group files by type — preserves upload order within each group
  const grouped = useMemo(() => {
    const g: Partial<Record<PortalDocument['type'], PortalDocument[]>> = {};
    documents.forEach(d => {
      if (!g[d.type]) g[d.type] = [];
      g[d.type]!.push(d);
    });
    return g;
  }, [documents]);

  const totalSize = useMemo(
    () => documents.reduce((sum, d) => sum + (d.size ?? 0), 0),
    [documents],
  );

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-start gap-3">
        <div
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 shrink-0"
          style={{ color: accentColor }}
        >
          <Shield size={20} />
        </div>
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-white">
            Secure Asset Vault
          </h3>
          {/* Summary line */}
          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
            <span className="text-[10px] font-bold text-white/40 uppercase">
              {documents.length} file{documents.length !== 1 ? 's' : ''}
            </span>
            {TYPE_ORDER.filter(t => grouped[t]?.length).map(t => (
              <span
                key={t}
                className="text-[10px] font-black uppercase"
                style={{ color: `${CAT[t].color}88` }}
              >
                · {grouped[t]!.length} {CAT[t].label}
              </span>
            ))}
            {totalSize > 0 && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-white/20">
                · <HardDrive size={9} /> {formatFileSize(totalSize)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      {documents.length > 0 ? (
        <div className="space-y-7">
          {TYPE_ORDER.filter(t => grouped[t]?.length).map(type => {
            const cat  = CAT[type];
            const files = grouped[type]!;
            let rowOffset = 0;
            // Accumulate row index across categories for staggered animation
            TYPE_ORDER.forEach(t => {
              if (t === type) return;
              rowOffset += grouped[t]?.length ?? 0;
            });

            return (
              <div key={type} className="space-y-2.5">

                {/* Section header */}
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                               text-[10px] font-black uppercase tracking-widest shrink-0"
                    style={{ background: `${cat.color}15`, color: cat.color }}
                  >
                    <cat.Icon size={11} />
                    {cat.label}
                    <span
                      className="ml-0.5 flex h-4 min-w-[1rem] px-1 items-center
                                 justify-center rounded-full text-[9px] font-black"
                      style={{ background: `${cat.color}25` }}
                    >
                      {files.length}
                    </span>
                  </div>
                  {/* Divider line */}
                  <div
                    className="flex-1 h-px"
                    style={{ background: `${cat.color}18` }}
                  />
                </div>

                {/* File rows */}
                <div className="space-y-2">
                  {files.map((file, i) => (
                    <DocRow key={file.id} doc={file} index={rowOffset + i} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── Empty state ── */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-16 flex flex-col items-center justify-center rounded-3xl
                     border-2 border-dashed border-white/5 bg-white/[0.01]"
        >
          <div className="p-4 rounded-2xl bg-white/5 mb-4">
            <Lock size={28} className="text-white/15" />
          </div>
          <p className="text-xs font-black text-white/20 uppercase tracking-[0.2em]">
            Vault is locked & empty
          </p>
          <p className="mt-2 text-[10px] font-bold text-white/10 uppercase text-center max-w-xs">
            Secure assets will appear here when shared by your strategist.
          </p>
        </motion.div>
      )}
    </div>
  );
};
