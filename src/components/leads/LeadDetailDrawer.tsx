// FILE: src/components/leads/LeadDetailDrawer.tsx
import React, { useState } from 'react';
import { Drawer } from '../ui/Drawer';
import { useUIStore } from '../../store/uiStore';
import { useLeadsStore } from '../../store/leadsStore';
import { Tabs } from '../ui/Tabs';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { StatusDropdown } from './StatusDropdown';
import { PriorityBadge } from './PriorityBadge';
import { formatCurrency } from '../../utils/calculations';
import { formatDate, getDaysLeft } from '../../utils/dateHelpers';
import { CITIES, PROJECT_TYPES, LEAD_SOURCES, SCOPE_OPTIONS } from '../../constants/constants';
import { Lead, PortalDocument } from '../../types';
import {
  X, Phone, Mail, MapPin, Calendar, Clock,
  Trash2, Archive, ArrowUpRight, MessageSquare,
  History, User, CheckCircle2, TrendingUp,
  BrainCircuit, Sparkles, AlertTriangle, IndianRupee, Share2,
  ShieldCheck, Eye, EyeOff, Copy, RefreshCw, ExternalLink, Lock,
  ToggleLeft, ToggleRight, Link2, Activity, Clock3, Files, Palette, Bot, Plus, FileText, Zap, Download, Pencil
} from 'lucide-react';
import toast from 'react-hot-toast';
import { generatePortalToken, getWhatsAppShareMessage } from '../../utils/portalUtils';
import { analyzeLead } from '../../utils/aiUtils';
import { useSettingsStore } from '../../store/settingsStore';
import { generateInvoicePDF } from '../../utils/invoiceGenerator';
import { VaultUploadModal } from '../vault/VaultUploadModal';
import { downloadVaultFile } from '../../utils/vaultUtils';
import { DocumentControl } from '../documents/DocumentControl';

export const LeadDetailDrawer: React.FC = () => {
  const { activeDrawerLeadId, closeDrawer, openEditLead } = useUIStore();
  const { leads, updateLead } = useLeadsStore();
  const owner = useSettingsStore(state => state.owner);
  const [activeTab, setActiveTab] = useState('overview');
  const [showVaultUpload, setShowVaultUpload] = useState(false);
  const lead = leads.find(l => l.id === activeDrawerLeadId);
  
  // Local state for smooth typing
  const [localDoctor, setLocalDoctor] = useState('');
  const [localPhone, setLocalPhone] = useState('');
  const [localNotes, setLocalNotes] = useState('');
  const [localValue, setLocalValue] = useState<number | string>('');
  const [localRevenue, setLocalRevenue] = useState<number | string>('');
  const [localInvoice, setLocalInvoice] = useState('');

  // Sync local state when lead changes
  React.useEffect(() => {
    if (lead) {
      setLocalDoctor(lead.doctorName || '');
      setLocalPhone(lead.phone || '');
      setLocalNotes(lead.notes || '');
      setLocalValue(lead.dealValue || 0);
      setLocalRevenue(lead.revenue || 0);
      setLocalInvoice(lead.invoiceNumber || '');
    }
  }, [lead?.id]);

  if (!lead) return null;

  const handleUpdate = async (changes: any) => {
    try {
      await updateLead(lead.id, changes);
      toast.success('Field updated!');
    } catch (error) {
      toast.error('Sync failed. Please retry.');
    }
  };

  const handleEditClick = () => {
    console.log('Rescue: Triggering Edit Lead Modal for', lead.id);
    openEditLead(lead.id);
  };

  const portalUrl = `${window.location.origin}/portal/${lead.portalToken || lead.id}`;

  const copyPortalLink = () => {
    navigator.clipboard.writeText(portalUrl).then(() => toast.success('Portal link copied!')).catch(() => toast.error('Failed to copy'));
  };

  const togglePortal = () => {
    const isEnabling = !lead.portalEnabled;
    const changes: Partial<Lead> = { portalEnabled: isEnabling };
    if (isEnabling && !lead.portalToken) {
      changes.portalToken = generatePortalToken();
    }
    updateLead(lead.id, changes);
    toast.success(isEnabling ? 'Portal enabled' : 'Portal disabled');
  };

  const sendWhatsApp = () => {
    const msg = getWhatsAppShareMessage(lead.clinicName, portalUrl);
    window.open(`https://wa.me/91${lead.phone}?text=${msg}`, '_blank');
  };

  const tabs = [
    { id: 'overview',   label: 'Overview',   icon: <MessageSquare size={14} /> },
    { id: 'financials', label: 'Financials', icon: <IndianRupee size={14} /> },
    { id: 'timeline',   label: 'Timeline',   icon: <Clock3 size={14} /> },
    { id: 'vault',      label: 'Vault',      icon: <Files size={14} /> },
    { id: 'documents',  label: 'Documents',   icon: <FileText size={14} /> },
    { id: 'portal',     label: 'Portal',     icon: <ShieldCheck size={14} /> },
    { id: 'referrals',  label: 'Referrals',  icon: <Share2 size={14} /> },
  ];

  const daysLeft = getDaysLeft(lead.deadline);
  const isOverdue = daysLeft !== null && daysLeft < 0;

  return (
    <Drawer isOpen={!!activeDrawerLeadId} onClose={closeDrawer} title={`Lead Details: ${lead.clinicName}`} maxWidth="max-w-2xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-2xl bg-bg-surface p-4 border border-white/5">
          <div className="space-y-1">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-bold text-text-muted uppercase tracking-widest">ID: {lead.id.slice(-6)}</span>
              {lead.aiScore && (
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-tighter border flex items-center
                  ${lead.aiScore === 'Hot' ? 'bg-danger/10 text-danger border-danger/20' : 
                    lead.aiScore === 'Medium' ? 'bg-warning/10 text-warning border-warning/20' : 
                    'bg-info/10 text-info border-info/20'}`}
                >
                  <Sparkles size={12} className="mr-1" /> AI-VERIFIED: {lead.aiScore.toUpperCase()}
                </div>
              )}
            </div>
            <h2 className="text-xl font-black text-text-primary capitalize">{lead.clinicName}</h2>
            {lead.doctorName && <p className="text-xs text-text-muted font-bold opacity-50">Dr. {lead.doctorName}</p>}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 text-[10px] border-blue-500/20 text-blue-400 font-black uppercase tracking-widest hover:bg-blue-500/10"
              onClick={handleEditClick}
            >
              <Pencil size={13} className="mr-1.5" /> Edit
            </Button>
            <StatusDropdown
              leadId={lead.id}
              currentStatus={lead.status}
            />
          </div>
        </div>

        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        <div className="min-h-[400px]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Feature G: AI Strategy */}
              <div className="rounded-2xl border border-accent/20 bg-accent/5 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-accent">
                    <Bot size={18} />
                    <h4 className="text-xs font-black uppercase tracking-widest">Masterpiece AI Strategy</h4>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-7 text-[10px] border-accent/30"
                    onClick={async () => {
                      const analysis = await analyzeLead(lead.notes || '');
                      updateLead(lead.id, { aiAnalysis: analysis, aiScore: analysis.score as any });
                      toast.success('AI Strategy Synced!');
                    }}
                  >
                    <RefreshCw size={12} className="mr-1" /> Update Advice
                  </Button>
                </div>
                {lead.aiAnalysis ? (
                  <div className="space-y-2">
                    <p className="text-[11px] text-text-muted leading-relaxed italic">"{lead.aiAnalysis.reason}"</p>
                    <div className="p-2.5 rounded-xl bg-accent/10 border border-accent/20">
                      <p className="text-[11px] text-text-primary font-bold"><Zap size={10} className="inline mr-1" />{lead.aiAnalysis.suggestion}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-text-muted">No AI strategy generated yet. Click update to analyze notes.</p>
                )}
              </div>

              {/* WhatsApp Save Name */}
              {lead.waName && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquare size={15} className="text-green-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-black text-green-400 uppercase tracking-widest">WhatsApp Save Name</p>
                      <p className="text-sm font-bold text-text-primary truncate">{lead.waName}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(lead.waName!).then(() => toast.success('WhatsApp Save Name copied!')).catch(() => toast.error('Failed to copy'))}
                    title="Copy WhatsApp Save Name"
                    className="shrink-0 p-1.5 rounded-lg text-text-muted hover:text-green-400 hover:bg-bg-card transition-colors"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Doctor Name" 
                  value={localDoctor} 
                  onChange={e => setLocalDoctor(e.target.value)} 
                  onBlur={() => handleUpdate({ doctorName: localDoctor })}
                />
                <Input 
                  label="Phone" 
                  value={localPhone} 
                  onChange={e => setLocalPhone(e.target.value)} 
                  onBlur={() => handleUpdate({ phone: localPhone })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-text-muted uppercase">Internal Notes</label>
                <textarea 
                  className="w-full min-h-[100px] rounded-xl bg-bg-surface border border-white/5 p-3 text-sm text-text-primary outline-none focus:border-accent/50"
                  value={localNotes}
                  onChange={e => setLocalNotes(e.target.value)}
                  onBlur={() => handleUpdate({ notes: localNotes })}
                  placeholder="Record discussions, requirements, or objections..."
                />
              </div>
            </div>
          )}

          {activeTab === 'financials' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Deal Value (₹)" 
                  type="number" 
                  value={localValue} 
                  onChange={e => setLocalValue(e.target.value)} 
                  onBlur={() => handleUpdate({ dealValue: Number(localValue) })}
                />
                <Input 
                  label="Revenue Collected (₹)" 
                  type="number" 
                  value={localRevenue} 
                  onChange={e => setLocalRevenue(e.target.value)} 
                  onBlur={() => handleUpdate({ revenue: Number(localRevenue) })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Payment Status</label>
                  <select 
                    className="w-full bg-bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
                    value={lead.paymentStatus}
                    onChange={(e) => handleUpdate({ paymentStatus: e.target.value })}
                  >
                    {['Pending', '50% Paid', 'Full Paid', 'Refunded'].map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <Input 
                  label="Invoice Number" 
                  value={localInvoice} 
                  onChange={e => setLocalInvoice(e.target.value)} 
                  onBlur={() => handleUpdate({ invoiceNumber: localInvoice })}
                />
              </div>

              {(!owner.name?.trim() || !owner.upiId?.trim()) && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-warning/10 border border-warning/20 text-warning text-xs font-bold">
                  <AlertTriangle size={14} className="shrink-0" />
                  Owner name / UPI ID not set — invoice will show placeholders. Fill in Settings to complete.
                </div>
              )}

              <div className="flex gap-3">
                 <Button
                   className="flex-1 h-12 text-xs font-black uppercase tracking-widest gap-2 bg-accent hover:bg-accent/90 shadow-xl shadow-accent/20"
                   onClick={() => {
                     try {
                       const safeClinicName = (lead.clinicName || 'Client').replace(/[^\w-]/g, '_');
                       const fileName = `INV-${safeClinicName}-${Date.now()}.pdf`;
                       generateInvoicePDF(
                         { ...lead, dealValue: Number(lead.dealValue) || 0, revenue: Number(lead.revenue) || 0 },
                         owner.name,
                         owner.upiId
                       ).save(fileName);
                       toast.success('Invoice downloaded! 🧾');
                     } catch (err: any) {
                       toast.error('Download failed: ' + (err.message || 'Unknown error'));
                     }
                   }}
                 >
                   <Download size={16} /> 🪄 DOWNLOAD INVOICE
                 </Button>
              </div>

              <div className="p-4 rounded-xl bg-accent/5 border border-accent/20 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-accent uppercase tracking-widest">Pending Balance</p>
                  <p className="text-xl font-black text-text-primary">{formatCurrency(lead.dealValue - lead.revenue)}</p>
                </div>
                <TrendingUp size={24} className="text-accent opacity-40" />
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Start Date</label>
                  <input 
                    type="date" 
                    className="w-full bg-bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
                    value={lead.startDate || ''}
                    onChange={(e) => handleUpdate({ startDate: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Deadline</label>
                  <input 
                    type="date" 
                    className="w-full bg-bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-accent"
                    value={lead.deadline || ''}
                    onChange={(e) => handleUpdate({ deadline: e.target.value })}
                  />
                </div>
              </div>

              <div className={`rounded-2xl p-8 text-center border overflow-hidden relative group
                ${isOverdue ? 'bg-danger/5 border-danger/20' : 'bg-success/5 border-success/20'}`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-60" style={{ color: isOverdue ? 'var(--danger)' : 'var(--success)' }}>Time Remaining</p>
                <div className="flex items-center justify-center space-x-3">
                  <span className="text-5xl font-black italic tracking-tighter" style={{ color: isOverdue ? 'var(--danger)' : 'var(--success)' }}>
                    {daysLeft !== null ? Math.abs(daysLeft) : '—'}
                  </span>
                  <span className="text-xl font-bold opacity-80" style={{ color: isOverdue ? 'var(--danger)' : 'var(--success)' }}>Days</span>
                </div>
                {isOverdue && <p className="text-[11px] font-bold text-danger mt-2 uppercase tracking-widest">Critical: Overdue</p>}
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Scope Confirmed</label>
                   <div className="flex gap-2">
                     {['PENDING', 'YES', 'NO'].map((opt) => (
                       <button
                         key={opt}
                         onClick={() => handleUpdate({ scopeConfirmed: opt })}
                         className={`flex-1 py-3 rounded-xl text-xs font-black transition-all border
                           ${lead.scopeConfirmed === opt 
                             ? 'bg-accent text-white border-accent shadow-lg shadow-accent/20' 
                             : 'bg-white/5 text-text-muted border-white/5 hover:bg-white/10'}`}
                       >
                         {opt}
                       </button>
                     ))}
                   </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Revision Notes</label>
                  <textarea 
                    className="w-full min-h-[120px] rounded-2xl bg-bg-surface border border-white/10 p-4 text-sm text-text-primary outline-none focus:border-accent transition-all"
                    value={lead.revisionNotes || ''}
                    onChange={e => handleUpdate({ revisionNotes: e.target.value })}
                    placeholder="Describe specific changes or requests from the client..."
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'vault' && (
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-text-primary">Secure Document Vault</h4>
                  <p className="text-xs text-text-muted uppercase font-bold tracking-tighter">
                    {(lead.documents || []).length} file{(lead.documents || []).length !== 1 ? 's' : ''} · Private
                  </p>
                </div>
                <Button
                  size="sm"
                  className="gap-1.5 bg-accent hover:bg-accent/90 text-white"
                  onClick={() => setShowVaultUpload(true)}
                >
                  <Plus size={14} /> Upload File
                </Button>
              </div>

              {/* File list */}
              <div className="grid gap-3">
                {(lead.documents || []).map((vaultDoc) => (
                  <div
                    key={vaultDoc.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all"
                  >
                    <div className="flex items-center space-x-4 min-w-0">
                      {/* Icon */}
                      <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl bg-accent/10">
                        {vaultDoc.type === 'image'
                          ? <Download size={18} className="text-blue-400" />
                          : vaultDoc.type === 'pdf'
                          ? <FileText size={18} className="text-red-400" />
                          : <FileText size={18} className="text-accent" />}
                      </div>

                      {/* Info */}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-text-primary truncate">{vaultDoc.name}</p>
                        <p className="text-[10px] text-text-muted font-bold uppercase">
                          {vaultDoc.type}
                          {vaultDoc.size ? ` · ${(vaultDoc.size / 1024).toFixed(0)} KB` : ''}
                          {' · '}{formatDate(vaultDoc.uploadedAt)}
                          {vaultDoc.isLocalFile && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-accent/10 text-accent text-[8px] font-black tracking-widest">
                              LOCAL
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      {/* Show/Hide in Portal Toggle */}
                      <button
                        className={`p-2 rounded-lg transition-colors ${
                          vaultDoc.showInPortal !== false
                            ? 'hover:bg-green-500/10 text-green-400'
                            : 'hover:bg-red-500/10 text-red-400'
                        }`}
                        title={vaultDoc.showInPortal !== false ? 'Visible in Client Portal' : 'Hidden from Client Portal'}
                        onClick={() => {
                          const toggleDocumentPortalVisibility = useLeadsStore.getState().toggleDocumentPortalVisibility;
                          toggleDocumentPortalVisibility(lead.id, vaultDoc.id);
                        }}
                      >
                        {vaultDoc.showInPortal !== false ? <Eye size={16} /> : <EyeOff size={16} />}
                      </button>

                      {vaultDoc.isLocalFile ? (
                        <button
                          className="p-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-text-primary transition-colors"
                          title="Download"
                          onClick={async () => {
                            const tid = toast.loading('Fetching from vault…');
                            try {
                              await downloadVaultFile(vaultDoc.id, vaultDoc.name, vaultDoc.mimeType);
                              toast.success('Downloaded!', { id: tid });
                            } catch {
                              toast.error('Download failed', { id: tid });
                            }
                          }}
                        >
                          <Download size={16} />
                        </button>
                      ) : (
                        <>
                          <a
                            href={vaultDoc.url}
                            download
                            className="p-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-text-primary transition-colors"
                            title="Download"
                          >
                            <Download size={16} />
                          </a>
                          <a
                            href={vaultDoc.url}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg hover:bg-white/5 text-text-muted hover:text-text-primary transition-colors"
                            title="Open in new tab"
                          >
                            <ExternalLink size={16} />
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                ))}

                {(lead.documents || []).length === 0 && (
                  <div
                    className="py-14 text-center border-2 border-dashed border-white/5 rounded-3xl cursor-pointer hover:border-accent/30 transition-colors"
                    onClick={() => setShowVaultUpload(true)}
                  >
                    <Files size={32} className="mx-auto mb-3 text-white/10" />
                    <p className="text-xs font-bold text-text-muted uppercase tracking-widest">Vault is Empty</p>
                    <p className="text-[10px] text-text-muted mt-1">Click to upload the first file</p>
                  </div>
                )}
              </div>

              {/* Upload modal */}
              <VaultUploadModal
                isOpen={showVaultUpload}
                onClose={() => setShowVaultUpload(false)}
                leadId={lead.id}
              />
            </div>
          )}

          {activeTab === 'documents' && (
            <DocumentControl 
              lead={lead} 
              onGenerateDocument={(type) => {
                console.log('Generate document:', type);
              }}
            />
          )}

          {activeTab === 'portal' && (
            <div className="space-y-6">
              <div className="rounded-24 border border-white/5 bg-white/[0.02] p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <ShieldCheck className={lead.portalEnabled ? 'text-success' : 'text-text-muted'} />
                    <div>
                      <h4 className="text-sm font-bold text-text-primary uppercase tracking-widest">Portal Access</h4>
                      <p className="text-xs text-text-muted italic">{lead.portalEnabled ? 'Live & Syncing' : 'Access Restricted'}</p>
                    </div>
                  </div>
                  <button onClick={togglePortal}>
                    {lead.portalEnabled ? <ToggleRight size={40} className="text-success" /> : <ToggleLeft size={40} className="text-text-muted" />}
                  </button>
                </div>

                {/* 🛡️ Masterpiece Security (New Feature) */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck size={16} className="text-accent" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-text-primary">Masterpiece Security</h4>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="flex items-center space-x-3">
                        <Lock size={16} className={lead.portalLocked ? 'text-warning' : 'text-text-muted'} />
                        <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest">Instant Portal Lock</span>
                      </div>
                      <button onClick={() => useLeadsStore.getState().togglePortalLock(lead.id)}>
                        {lead.portalLocked ? <ToggleRight size={32} className="text-warning" /> : <ToggleLeft size={32} className="text-text-muted" />}
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="flex items-center space-x-3">
                        <RefreshCw size={16} className="text-text-muted" />
                        <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest">Regenerate Masterpiece Link</span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-8 text-[9px] border-white/10 text-danger hover:bg-danger/5"
                        onClick={() => {
                          if (confirm('🔥 ALERT: This will kill the old link instantly. Are you sure?')) {
                            useLeadsStore.getState().regeneratePortalToken(lead.id);
                            toast.success('New Link Generated!');
                          }
                        }}
                      >
                        🔥 BURN & SYNC
                      </Button>
                    </div>
                  </div>
                </div>

                {/* 🏮 Visitor Forensics (Real-Time Tracking) */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center space-x-2">
                    <Activity size={16} className="text-success" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-text-primary">Real-Time Forensics</h4>
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {lead.portalVisitLog?.length ? (
                      [...lead.portalVisitLog].slice(0, 10).map((visit, i) => (
                        <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5">
                          <div className="flex items-center space-x-3">
                            <div className="text-lg">
                              {visit.device?.includes('iPhone') || visit.device?.includes('Mobile') ? '📱' : '💻'}
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-text-primary uppercase tracking-tighter">{visit.device || 'Unknown Device'}</p>
                              <p className="text-[9px] text-text-muted font-black">{visit.region || 'Live Trace'}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[9px] font-bold text-text-muted italic">{formatDate(visit.timestamp)}</p>
                            <p className="text-[9px] font-black text-accent uppercase">{visit.browser || 'Browser'}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-[11px] text-text-muted italic">No historical visits tracked yet.</p>
                    )}
                  </div>
                </div>

                {/* Founder Personalized Header (New Feature) */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center space-x-2">
                    <Bot size={16} className="text-accent" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-text-primary">Founder Personalization</h4>
                  </div>
                  <Input 
                    label="Personal Welcome Note" 
                    placeholder="e.g. Welcome Dr. Sanju, here is your project overview!"
                    value={lead.portalPersonalNote || ''}
                    onChange={e => handleUpdate({ portalPersonalNote: e.target.value })}
                  />
                  <Input 
                    label="Video Intro URL (YouTube/Loom/Vimeo)" 
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={lead.portalVideoUrl || ''}
                    onChange={e => handleUpdate({ portalVideoUrl: e.target.value })}
                  />
                </div>

                {/* Brand Personalization (Feature D) */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center space-x-2">
                    <Palette size={16} className="text-accent" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-text-primary">Theme Personalization</h4>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {['#4F46E5', '#EF4444', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6'].map(color => (
                      <button
                        key={color}
                        onClick={() => useLeadsStore.getState().updatePortalColor(lead.id, color)}
                        className={`group relative h-10 w-10 rounded-xl transition-all hover:scale-110 active:scale-95
                          ${lead.portalPrimaryColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-bg-card shadow-lg shadow-black/40' : 'border border-white/10'}`}
                        style={{ backgroundColor: color }}
                      >
                         {lead.portalPrimaryColor === color && <CheckCircle2 size={16} className="text-white absolute -top-1 -right-1" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Content Visibility (New Feature) */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center space-x-2">
                    <Eye size={16} className="text-accent" />
                    <h4 className="text-xs font-black uppercase tracking-widest text-text-primary">Content Visibility</h4>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center space-x-3">
                      <Sparkles size={16} className="text-text-muted" />
                      <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest">Masterpieces & Inspiration</span>
                    </div>
                    <button onClick={() => handleUpdate({ showPortfolio: lead.showPortfolio === false })}>
                      {lead.showPortfolio !== false ? <ToggleRight size={32} className="text-success" /> : <ToggleLeft size={32} className="text-text-muted" />}
                    </button>
                  </div>
                </div>

                {lead.portalEnabled && (
                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <div className="flex gap-2">
                       <Button variant="outline" className="flex-1 text-xs h-10" onClick={copyPortalLink}><Copy size={14} className="mr-2"/> Copy Link</Button>
                       <Button variant="primary" className="flex-1 text-xs h-10" onClick={sendWhatsApp}><Share2 size={14} className="mr-2"/> Share WA</Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          {activeTab === 'referrals' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                 <div className="p-4 rounded-2xl bg-accent/5 border border-accent/10 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                       <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-accent/10 text-accent">
                          <Share2 size={20} />
                       </div>
                       <div>
                          <p className="text-sm font-bold text-text-primary">Referral Engine</p>
                          <p className="text-[10px] text-text-muted uppercase font-black">Viral Growth Mechanism</p>
                       </div>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-black uppercase tracking-tighter">
                       {lead.referralCount || 0} REFERRED
                    </div>
                 </div>
              </div>

              <div className="space-y-4">
                <Input 
                   label="Referred By" 
                   placeholder="Who introduced this client?"
                   value={lead.referredBy || ''} 
                   onChange={e => handleUpdate({ referredBy: e.target.value })} 
                />
                <Input 
                   label="Referral Given To" 
                   placeholder="Who did you refer this client to?"
                   value={lead.referralGivenTo || ''} 
                   onChange={e => handleUpdate({ referralGivenTo: e.target.value })} 
                />
              </div>

              <div className="p-4 rounded-2xl border border-white/5 bg-white/[0.02]">
                 <p className="text-[11px] text-text-muted italic leading-relaxed">
                   Tip: Clients referred by existing masterpiece-holders have a 40% higher conversion rate. Track the chain to identify your top brand ambassadors.
                 </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Drawer>
  );
};
