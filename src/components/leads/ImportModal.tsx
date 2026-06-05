// FILE: src/components/leads/ImportModal.tsx
import React, { useRef, useState } from 'react';
import { X, Upload, AlertCircle, CheckCircle, FileText, Download, Archive } from 'lucide-react';
import { Button } from '../ui/Button';
import { useLeadsStore } from '../../store/leadsStore';
import { Lead, ProjectType, LeadSource } from '../../types';
import { calculatePriorityScore, calculateRevenue, getWAName } from '../../utils/calculations';
import { generatePortalToken, getMilestonesForStatus, DEFAULT_MILESTONES } from '../../utils/portalUtils';
import { NEXT_ACTIONS } from '../../constants/constants';
import toast from 'react-hot-toast';

// ─── Column Auto-Detection ────────────────────────────────────────────────────
// Maps common Google Sheet / CRM export column names → our Lead fields
const COLUMN_MAP: Record<string, string> = {
  // Clinic Name
  'clinic name': 'clinicName', 'clinic': 'clinicName', 'hospital': 'clinicName',
  'hospital name': 'clinicName', 'business name': 'clinicName', 'practice name': 'clinicName',
  'name': 'clinicName', 'company': 'clinicName',
  // Doctor Name  ← "Owner Name" is the column name in your CRM export
  'doctor name': 'doctorName', 'doctor': 'doctorName', 'dr': 'doctorName',
  'dr name': 'doctorName', 'contact name': 'doctorName', 'contact': 'doctorName',
  'owner': 'doctorName', 'owner name': 'doctorName', 'person': 'doctorName',
  // Phone
  'phone': 'phone', 'mobile': 'phone', 'phone number': 'phone',
  'mobile number': 'phone', 'contact number': 'phone',
  'number': 'phone', 'ph': 'phone', 'mob': 'phone',
  // City
  'city': 'city', 'location': 'city', 'area': 'city', 'place': 'city', 'district': 'city',
  // Status
  'status': 'status', 'stage': 'status', 'current status': 'status', 'lead status': 'status',
  // Project Type  ← added
  'project type': 'projectType', 'type': 'projectType', 'service': 'projectType',
  // Deal Value
  'deal value': 'dealValue', 'deal value ': 'dealValue', // trailing ₹ stripped by normalizer
  'budget': 'dealValue', 'value': 'dealValue', 'amount': 'dealValue',
  'price': 'dealValue', 'quote': 'dealValue',
  // Notes
  'notes': 'notes', 'remarks': 'notes', 'comment': 'notes', 'comments': 'notes',
  'description': 'notes', 'details': 'notes', 'info': 'notes',
  // Lead Source
  'source': 'source', 'lead source': 'source', 'from': 'source', 'channel': 'source',
  // WhatsApp Name  ← added (your CRM export already has this column)
  'whatsapp name': 'waName', 'whatsapp save name': 'waName', 'wa name': 'waName',
  'contact label': 'waName',
  // Archived  ← added
  'archived': 'archived', 'is archived': 'archived', 'archive': 'archived',
};

const VALID_STAGES = [
  'New', 'Outreached', 'Follow-Up 1', 'Follow-Up 2', 'Interested',
  'Meeting Booked', 'Meeting Done', 'Proposal Sent', 'Negotiating',
  'Contract Sent', 'Paid 50%', 'Project In Progress', 'Revision',
  'Final Reminder', 'Full Paid', 'Deal Closed', 'Waitlisted',
  'Not Interested', 'Dead',
];

const VALID_SOURCES: LeadSource[] = [
  'Manual Entry', 'Import', 'Referral', 'Repeat Client',
  'Google Maps', 'JustDial', 'Instagram', 'Other',
];

const VALID_PROJECT_TYPES: ProjectType[] = [
  'Website', 'Landing Page', 'Website + Landing Page',
];

// Values that mean "no doctor name available"
const EMPTY_DOCTOR_VALUES = ['not found', 'n/a', 'na', 'none', 'unknown', '-', '—', ''];

function normalizeHeader(h: string): string {
  // Strip currency symbols, parentheses, extra whitespace — keep letters, numbers, spaces
  return h.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
}

function parseCSV(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
        else { inQuotes = !inQuotes; }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map(line => {
    const values = parseLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = values[i] || ''; });
    return row;
  }).filter(row => Object.values(row).some(v => v.trim()));

  return { headers, rows };
}

function buildLead(row: Record<string, string>, mapping: Record<string, string>): Partial<Lead> & { _errors: string[] } {
  const get = (field: string) => {
    const col = Object.entries(mapping).find(([, v]) => v === field)?.[0];
    return col ? (row[col] || '').trim() : '';
  };

  const _errors: string[] = [];
  const clinicName = get('clinicName');
  const phone = get('phone');

  if (!clinicName) _errors.push('Missing clinic name');
  if (!phone) _errors.push('Missing phone');

  // ── Status ────────────────────────────────────────────────────────────────
  const rawStatus = get('status');
  const status = VALID_STAGES.find(s => s.toLowerCase() === rawStatus.toLowerCase()) || 'Outreached';

  // ── Source ────────────────────────────────────────────────────────────────
  const rawSource = get('source');
  const source: LeadSource = VALID_SOURCES.find(s => s.toLowerCase() === rawSource.toLowerCase()) || 'Import';

  // ── Project Type  ─────────────────────────────────────────────────────────
  const rawProjectType = get('projectType');
  const projectType: ProjectType = VALID_PROJECT_TYPES.find(
    p => p.toLowerCase() === rawProjectType.toLowerCase()
  ) || 'Website';

  // ── Deal Value — strip ₹, commas, spaces ─────────────────────────────────
  const dealValue = Number(get('dealValue').replace(/[₹,\s]/g, '')) || 15000;

  // ── Doctor Name — treat "Not found" and similar as blank ─────────────────
  const rawDoctor = get('doctorName').trim();
  const doctorName = EMPTY_DOCTOR_VALUES.includes(rawDoctor.toLowerCase()) ? '' : rawDoctor;

  // ── City ─────────────────────────────────────────────────────────────────
  // Normalize sub-district variants → standard city (e.g. "Kanyakumari (Nagercoil)" → "Kanyakumari")
  const rawCity = get('city') || 'Other';
  const city = rawCity.toLowerCase().startsWith('kanyakumari') ? 'Kanyakumari' : rawCity;

  // ── Notes ─────────────────────────────────────────────────────────────────
  const notes = get('notes') || '';

  // ── Archived — "ARCHIVED", "yes", "true", "1" → archived ─────────────────
  const rawArchived = get('archived').toLowerCase();
  const archived = ['archived', 'yes', 'true', '1'].includes(rawArchived);

  // ── WhatsApp Name ─────────────────────────────────────────────────────────
  // Use the value from CSV if available; otherwise auto-generate from clinic + doctor
  const csvWaName = get('waName').trim();
  const waName = csvWaName || getWAName(clinicName, doctorName);

  const now = new Date().toISOString();

  const partial: Partial<Lead> = {
    clinicName,
    doctorName,
    phone,
    city,
    status,
    dealValue,
    source,
    projectType,
    notes,
    waName,
    archived,
    ...(archived && { archiveReason: 'Imported as archived', archivedAt: now }),
    scopeConfirmed: 'PENDING',
    paymentStatus: 'Pending',
    contactCount: 0,
    dateAdded: now,
    lastContact: now,
    portalToken: generatePortalToken(),
    portalEnabled: false,
    portalLocked: false,
    portalExpiry: '',
    portalVideoUrl: '',
    portalPersonalNote: '',
    showPortfolio: true,
    showDealValue: true,
    showPendingBalance: true,
    showDeadline: true,
    showActivityFeed: true,
    activityFeed: [],
    milestones: getMilestonesForStatus(DEFAULT_MILESTONES),
    documents: [],
    portalTotalViews: 0,
    aiScore: 'Medium',
  };

  partial.nextAction = NEXT_ACTIONS[status] || '';
  partial.priority = calculatePriorityScore(partial as Lead, 7);
  partial.revenue = calculateRevenue(dealValue, status);

  return { ...partial, _errors } as any;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface ImportModalProps {
  onClose: () => void;
}

type Step = 'upload' | 'map' | 'preview';

export const ImportModal: React.FC<ImportModalProps> = ({ onClose }) => {
  const { importLeads, leads } = useLeadsStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>('upload');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const [fileName, setFileName] = useState('');

  // ── Step 1: File Upload ────────────────────────────────────────────────────
  const handleFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file (File → Download → CSV from Google Sheets)');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const { headers: h, rows: r } = parseCSV(text);
      if (!h.length) { toast.error('Could not parse CSV. Check the file.'); return; }
      setHeaders(h);
      setRows(r);

      // Auto-detect column mapping
      const autoMap: Record<string, string> = {};
      h.forEach(header => {
        const norm = normalizeHeader(header);
        if (COLUMN_MAP[norm]) autoMap[header] = COLUMN_MAP[norm];
      });
      setMapping(autoMap);
      setStep('map');
    };
    reader.readAsText(file);
  };

  // ── Step 2: Column Mapping Options ────────────────────────────────────────
  const LEAD_FIELDS = [
    { value: '',            label: '— Skip this column —' },
    { value: 'clinicName',  label: 'Clinic Name *' },
    { value: 'doctorName',  label: 'Doctor / Owner Name (optional)' },
    { value: 'phone',       label: 'Phone *' },
    { value: 'city',        label: 'City' },
    { value: 'status',      label: 'Status / Stage' },
    { value: 'projectType', label: 'Project Type' },
    { value: 'dealValue',   label: 'Deal Value (₹)' },
    { value: 'notes',       label: 'Notes / Remarks' },
    { value: 'source',      label: 'Lead Source' },
    { value: 'waName',      label: 'WhatsApp Save Name' },
    { value: 'archived',    label: 'Archived (ARCHIVED/yes = archived)' },
  ];

  // ── Step 3: Build & validate leads ────────────────────────────────────────
  const builtLeads = rows.map(row => buildLead(row, mapping));
  const existingPhones = new Set(leads.map(l => l.phone));
  const validLeads   = builtLeads.filter((l: any) => l._errors.length === 0 && l.phone && !existingPhones.has(l.phone));
  const errorLeads   = builtLeads.filter((l: any) => l._errors.length > 0);
  const dupLeads     = builtLeads.filter((l: any) => l._errors.length === 0 && l.phone && existingPhones.has(l.phone));
  const archivedCount = validLeads.filter((l: any) => l.archived).length;
  const activeCount   = validLeads.filter((l: any) => !l.archived).length;

  const handleImport = async () => {
    if (!validLeads.length) { toast.error('No valid leads to import!'); return; }
    setImporting(true);
    try {
      await importLeads(validLeads.map(({ _errors, ...l }: any) => l) as Lead[]);
      toast.success(`${validLeads.length} leads imported! (${activeCount} active, ${archivedCount} archived)`);
      onClose();
    } catch (err: any) {
      console.error('Import error:', err);
      toast.error('Import failed: ' + (err?.message || 'Unknown error'));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-bg-card border border-border-subtle shadow-2xl flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border-subtle shrink-0">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Import Leads from CSV</h2>
            <p className="text-xs text-text-muted mt-0.5">
              {step === 'upload' && 'Step 1 of 3 — Upload your CSV file'}
              {step === 'map'    && `Step 2 of 3 — Auto-mapped ${Object.keys(mapping).length} of ${headers.length} columns`}
              {step === 'preview' && `Step 3 of 3 — Review ${rows.length} leads before importing`}
            </p>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary p-1 rounded-lg hover:bg-bg-surface transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-5 flex-1">

          {/* ── STEP 1: UPLOAD ───────────────────────────────────────────── */}
          {step === 'upload' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-4 space-y-2">
                <p className="text-sm font-semibold text-blue-400">How to export from Google Sheets:</p>
                <ol className="text-sm text-text-secondary space-y-1 list-decimal list-inside">
                  <li>Open your Google Sheet</li>
                  <li>Click <strong>File</strong> → <strong>Download</strong> → <strong>Comma Separated Values (.csv)</strong></li>
                  <li>Upload that .csv file below</li>
                </ol>
                <p className="text-xs text-text-muted mt-1">
                  Required: <strong>Clinic/Business Name</strong> + <strong>Phone</strong>. All other columns are optional.
                </p>
              </div>

              {/* Sample CSV download */}
              <button
                type="button"
                onClick={() => {
                  const csv = [
                    'Business Name,Owner Name,Phone,City,Status,Project Type,Deal Value (₹),Notes,Lead Source,WhatsApp Name,Archived',
                    'Smile Dental,Dr. Arjun,9876543210,Chennai,Outreached,Website,"₹15,000.00",Called today,Google Maps,Smile Dental - Dr. Arjun,',
                    'Care Clinic,,9123456780,Coimbatore,New,Website,"₹15,000.00",,Import,Care Clinic,',
                    'Old Clinic,Not found,9001234567,Madurai,Dead,Website,"₹15,000.00",Archived lead,Import,Old Clinic,ARCHIVED',
                  ].join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url; a.download = 'sample_leads.csv'; a.click();
                  URL.revokeObjectURL(url);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-border-subtle py-2.5 text-xs text-text-muted hover:text-text-primary hover:border-accent/40 transition-colors"
              >
                <Download size={13} /> Download Sample CSV (matches your CRM export format exactly)
              </button>

              {/* Drop zone */}
              <div
                className="border-2 border-dashed border-border-subtle rounded-xl p-10 text-center cursor-pointer hover:border-blue-500/50 transition-colors"
                onClick={() => fileRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
              >
                <Upload size={32} className="mx-auto mb-3 text-text-muted" />
                <p className="text-text-primary font-medium">Click to upload or drag & drop</p>
                <p className="text-xs text-text-muted mt-1">CSV files only</p>
              </div>
              <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
            </div>
          )}

          {/* ── STEP 2: COLUMN MAPPING ───────────────────────────────────── */}
          {step === 'map' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <FileText size={16} />
                  <span>{fileName} — {rows.length} rows, {headers.length} columns</span>
                </div>
                <span className="text-xs text-green-400 font-bold">
                  {Object.keys(mapping).length} auto-detected
                </span>
              </div>

              <p className="text-xs text-text-secondary">
                Green rows were auto-detected. Check and adjust if needed. Columns marked * are required.
              </p>

              <div className="space-y-1.5">
                {headers.map(header => {
                  const isAutoMapped = !!mapping[header];
                  return (
                    <div
                      key={header}
                      className={`flex items-center gap-3 rounded-lg p-2.5 ${isAutoMapped ? 'bg-green-500/5 border border-green-500/20' : 'bg-bg-surface border border-transparent'}`}
                    >
                      <div className="w-44 shrink-0 truncate text-sm font-medium text-text-primary" title={header}>
                        {header}
                      </div>
                      <div className="text-text-muted text-xs">→</div>
                      <select
                        value={mapping[header] || ''}
                        onChange={e => setMapping(prev => ({ ...prev, [header]: e.target.value }))}
                        className={`flex-1 rounded-lg bg-bg-card border text-sm text-text-primary px-2.5 py-1.5 focus:outline-none focus:border-blue-500 ${isAutoMapped ? 'border-green-500/30' : 'border-border-subtle'}`}
                      >
                        {LEAD_FIELDS.map(f => (
                          <option key={f.value} value={f.value}>{f.label}</option>
                        ))}
                      </select>
                      <div className="w-28 shrink-0 truncate text-xs text-text-muted italic" title={rows[0]?.[header]}>
                        {rows[0]?.[header] || '—'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {!Object.values(mapping).includes('clinicName') && (
                <div className="flex items-center gap-2 text-yellow-400 text-sm bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                  <AlertCircle size={16} />
                  Map at least <strong>Clinic Name</strong> and <strong>Phone</strong> to continue.
                </div>
              )}
            </div>
          )}

          {/* ── STEP 3: PREVIEW ──────────────────────────────────────────── */}
          {step === 'preview' && (
            <div className="space-y-4">
              {/* Summary cards */}
              <div className="grid grid-cols-4 gap-2">
                <div className="rounded-xl bg-green-500/10 border border-green-500/20 p-3 text-center">
                  <p className="text-xl font-bold text-green-400">{activeCount}</p>
                  <p className="text-[10px] text-text-muted mt-0.5">Active leads</p>
                </div>
                <div className="rounded-xl bg-orange-500/10 border border-orange-500/20 p-3 text-center">
                  <p className="text-xl font-bold text-orange-400">{archivedCount}</p>
                  <p className="text-[10px] text-text-muted mt-0.5">Archived leads</p>
                </div>
                <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/20 p-3 text-center">
                  <p className="text-xl font-bold text-yellow-400">{dupLeads.length}</p>
                  <p className="text-[10px] text-text-muted mt-0.5">Duplicates</p>
                </div>
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-center">
                  <p className="text-xl font-bold text-red-400">{errorLeads.length}</p>
                  <p className="text-[10px] text-text-muted mt-0.5">Errors</p>
                </div>
              </div>

              {/* Preview table */}
              <div className="overflow-x-auto rounded-xl border border-border-subtle">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-bg-surface text-text-muted text-left text-xs">
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Clinic Name</th>
                      <th className="px-3 py-2">Doctor</th>
                      <th className="px-3 py-2">Phone</th>
                      <th className="px-3 py-2">City</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">WhatsApp Save Name</th>
                      <th className="px-3 py-2">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {builtLeads.map((lead: any, i) => {
                      const isDup = existingPhones.has(lead.phone) && lead._errors.length === 0;
                      const hasError = lead._errors.length > 0;
                      const isArchived = lead.archived;
                      return (
                        <tr
                          key={i}
                          className={`border-t border-border-subtle text-xs ${hasError ? 'opacity-40' : isDup ? 'opacity-50' : ''}`}
                        >
                          <td className="px-3 py-2 text-text-muted">{i + 1}</td>
                          <td className="px-3 py-2 text-text-primary font-medium max-w-[140px] truncate">
                            {lead.clinicName || <span className="text-red-400">Missing</span>}
                          </td>
                          <td className="px-3 py-2 text-text-secondary">
                            {lead.doctorName || <span className="text-text-muted italic">—</span>}
                          </td>
                          <td className="px-3 py-2 text-text-secondary">
                            {lead.phone || <span className="text-red-400">Missing</span>}
                          </td>
                          <td className="px-3 py-2 text-text-muted max-w-[80px] truncate">{lead.city}</td>
                          <td className="px-3 py-2 text-text-muted">{lead.status}</td>
                          <td className="px-3 py-2 text-text-muted max-w-[120px] truncate" title={lead.waName}>
                            {lead.waName || '—'}
                          </td>
                          <td className="px-3 py-2">
                            {hasError && <span className="text-red-400">{lead._errors.join(', ')}</span>}
                            {isDup && <span className="text-yellow-400">Duplicate</span>}
                            {!hasError && !isDup && isArchived && (
                              <span className="text-orange-400 flex items-center gap-1">
                                <Archive size={11} /> Archived
                              </span>
                            )}
                            {!hasError && !isDup && !isArchived && (
                              <span className="text-green-400 flex items-center gap-1">
                                <CheckCircle size={11} /> Active
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-5 border-t border-border-subtle shrink-0">
          <Button
            variant="outline"
            onClick={() => {
              if (step === 'map') setStep('upload');
              else if (step === 'preview') setStep('map');
              else onClose();
            }}
          >
            {step === 'upload' ? 'Cancel' : 'Back'}
          </Button>

          <div className="flex gap-3">
            {step === 'map' && (
              <Button
                onClick={() => setStep('preview')}
                disabled={!Object.values(mapping).includes('clinicName') || !Object.values(mapping).includes('phone')}
              >
                Preview {rows.length} Leads →
              </Button>
            )}
            {step === 'preview' && (
              <Button onClick={handleImport} disabled={importing || validLeads.length === 0}>
                {importing ? 'Importing...' : `Import ${validLeads.length} Leads`}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
