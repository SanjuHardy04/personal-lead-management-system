// FILE: src/components/documents/DocumentControl.tsx
// Admin Document Management - Control Center

import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Download, Eye, EyeOff, Trash2, Mail, 
  Search, Filter, RefreshCw, Clock, ChevronDown, 
  CheckSquare, Square, MoreVertical, Zap, Send,
  FileCheck, AlertCircle, Upload
} from 'lucide-react';
import { Lead, PortalDocument, DocumentType } from '../../types';
import { useLeadsStore } from '../../store/leadsStore';
import { downloadVaultFile, VAULT_MAX_BYTES, formatFileSize } from '../../utils/vaultUtils';
import { trackDocumentDownload, getDocumentAnalytics, getTimeAgo } from '../../hooks/useDocumentAnalytics';
import { formatDate } from '../../utils/dateHelpers';
import toast from 'react-hot-toast';

interface DocumentControlProps {
  lead: Lead;
  onGenerateDocument: (type: 'proposal' | 'contract' | 'handover' | 'invoice') => void;
}

type FilterType = 'all' | 'proposal' | 'contract' | 'handover' | 'invoice';

export const DocumentControl: React.FC<DocumentControlProps> = ({ lead, onGenerateDocument }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [expandedDoc, setExpandedDoc] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toggleDocumentPortalVisibility, uploadVaultFile, deleteDocument, setPendingDocumentRequest, getLeadById } = useLeadsStore();
  
  // Get fresh lead data from store
  const freshLead = getLeadById ? getLeadById(lead?.id) : lead;
  const documents = freshLead?.documents || [];

  const ACCEPTED_MIME = [
    'application/pdf', 'image/png', 'image/jpeg', 
    'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    toast.loading('Uploading...', { id: 'upload' });
    if (!ACCEPTED_MIME.includes(file.type)) {
      toast.error('File type not supported', { id: 'upload' });
      return;
    }
    if (file.size > VAULT_MAX_BYTES) {
      toast.error('File too large', { id: 'upload' });
      return;
    }
    setUploading(true);
    try {
      await uploadVaultFile(lead.id, file);
      toast.success('Uploaded', { id: 'upload' });
    } catch (err: any) {
      console.error('Upload error:', err);
      toast.error(err?.message || 'Upload failed', { id: 'upload' });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerDocumentGeneration = (type: 'proposal' | 'contract' | 'handover' | 'invoice' | 'clientguide') => {
    const docTypeMap: Record<string, DocumentType> = {
      proposal: 'proposal', contract: 'contract', handover: 'handover', invoice: 'invoice_50', clientguide: 'clientguide'
    };
    const finalType = docTypeMap[type];
    if (!finalType) { toast.error('Unknown type'); return; }
    setPendingDocumentRequest({
      leadId: lead.id, clinicName: lead.clinicName, documentType: finalType,
      triggerStatus: type, targetStatus: type === 'invoice' ? 'Invoice Sent' : type === 'contract' ? 'Contract Sent' : type === 'handover' ? 'Handover Done' : 'Client Guide Shared'
    });
    toast.success(`Generating ${type}...`);
  };

  const analytics = useMemo(() => {
    const totalDownloads = documents.reduce((sum, d) => sum + (d.downloadCount || 0), 0);
    const activities = (lead as any).documentActivity || [];
    const sorted = [...activities].sort((a: any, b: any) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ).slice(0, 5);
    
    return {
      totalDocuments: documents.length,
      totalDownloads,
      lastActivity: sorted[0]?.timestamp || null
    };
  }, [documents, lead]);

  const filteredDocuments = useMemo(() => {
    const docs = documents.filter((doc: any) => {
      const matchesSearch = doc.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const docType = doc.documentType || 'unknown';
      // Map filter "invoice" to both invoice_50 and invoice_100 OR check name for INV-
      const isInvoiceFilter = filterType === 'invoice' && (
        docType === 'invoice_50' || 
        docType === 'invoice_100' ||
        doc.name?.toUpperCase().startsWith('INV-')
      );
      const matchesFilter = filterType === 'all' || docType === filterType || isInvoiceFilter;
      return matchesSearch && matchesFilter;
    });
    return docs;
  }, [documents, searchQuery, filterType]);

  const handleToggleVisibility = async (docId: string) => {
    try {
      await toggleDocumentPortalVisibility(lead.id, docId);
      toast.success('Visibility updated');
    } catch (error) {
      toast.error('Failed to update visibility');
    }
  };

  const handleDeleteDocument = async (docId: string, docName: string) => {
    if (!confirm(`Delete "${docName}"? This cannot be undone.`)) return;
    try {
      await deleteDocument(lead.id, docId);
      toast.success('Document deleted');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleDownload = async (doc: any) => {
    const tid = toast.loading('Downloading...');
    try {
      await downloadVaultFile(doc.id, doc.name, doc.mimeType);
      await trackDocumentDownload(lead.id, doc.id, doc.name);
      toast.success('Downloaded!', { id: tid });
    } catch (error) {
      toast.error('Download failed', { id: tid });
    }
  };

  const handleSelectAll = () => {
    if (selectedDocs.length === filteredDocuments.length) {
      setSelectedDocs([]);
    } else {
      setSelectedDocs(filteredDocuments.map((d: any) => d.id));
    }
  };

  const handleSelectDoc = (docId: string) => {
    setSelectedDocs(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const handleBulkShow = async () => {
    for (const docId of selectedDocs) {
      const doc = documents.find((d: any) => d.id === docId);
      if (doc && doc.showInPortal === false) {
        await toggleDocumentPortalVisibility(lead.id, docId);
      }
    }
    toast.success(`${selectedDocs.length} documents now visible`);
    setSelectedDocs([]);
  };

  const handleBulkHide = async () => {
    for (const docId of selectedDocs) {
      const doc = documents.find((d: any) => d.id === docId);
      if (doc && doc.showInPortal !== false) {
        await toggleDocumentPortalVisibility(lead.id, docId);
      }
    }
    toast.success(`${selectedDocs.length} documents hidden`);
    setSelectedDocs([]);
  };

  const getDocIcon = (type: string) => {
    switch (type) {
      case 'proposal': return '📝';
      case 'contract': return '⚖️';
      case 'handover': return '📦';
      case 'invoice_50':
      case 'invoice_100': return '💳';
      default: return '📄';
    }
  };

  const getDocLabel = (type: string) => {
    switch (type) {
      case 'proposal': return 'Proposal';
      case 'contract': return 'Contract';
      case 'handover': return 'Handover';
      case 'invoice_50': return 'Invoice 50%';
      case 'invoice_100': return 'Invoice 100%';
      default: return 'Document';
    }
  };

  const getStatusBadge = (doc: any) => {
    if (doc.showInPortal === false) {
      return <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded">Hidden</span>;
    }
    if (doc.status === 'approved') {
      return <span className="px-2 py-0.5 bg-green-100 text-green-600 text-[10px] font-bold rounded">Approved</span>;
    }
    if (doc.status === 'sent') {
      return <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-[10px] font-bold rounded">Sent</span>;
    }
    return <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-bold rounded">Draft</span>;
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-2xl p-4 border border-indigo-500/20">
        <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
          <Zap size={14} /> Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <button
            onClick={() => triggerDocumentGeneration('proposal')}
            className="px-3 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            📝 Generate Proposal
          </button>
          <button
            onClick={() => triggerDocumentGeneration('contract')}
            className="px-3 py-2 bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            ⚖️ Generate Contract
          </button>
          <button
            onClick={() => triggerDocumentGeneration('handover')}
            className="px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            📦 Generate Handover
          </button>
          <button
            onClick={() => triggerDocumentGeneration('clientguide')}
            className="px-3 py-2 bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            📘 Client Guide
          </button>
          <button
            onClick={() => triggerDocumentGeneration('invoice')}
            className="px-3 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
          >
            💳 Generate Invoice
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-3 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {uploading ? (
              <>⏳ Uploading...</>
            ) : (
              <>📤 Upload Custom</>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.svg,.txt"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {/* Analytics */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
          <div className="text-2xl font-bold text-white">{analytics.totalDocuments}</div>
          <div className="text-[10px] text-gray-400 uppercase tracking-widest">Total Documents</div>
        </div>
        <div className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
          <div className="text-2xl font-bold text-white">{analytics.totalDownloads}</div>
          <div className="text-[10px] text-gray-400 uppercase tracking-widest">Total Downloads</div>
        </div>
        <div className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
          <div className="text-lg font-bold text-white">
            {analytics.lastActivity ? getTimeAgo(analytics.lastActivity) : 'No activity'}
          </div>
          <div className="text-[10px] text-gray-400 uppercase tracking-widest">Last Activity</div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['all', 'proposal', 'contract', 'invoice', 'handover'] as FilterType[]).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                filterType === type
                  ? 'bg-indigo-500 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {type === 'all' ? 'All' : getDocLabel(type)}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedDocs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex items-center justify-between"
        >
          <span className="text-sm text-amber-400 font-bold">
            {selectedDocs.length} document(s) selected
          </span>
          <div className="flex gap-2">
            <button
              onClick={handleBulkShow}
              className="px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-xs font-bold flex items-center gap-1"
            >
              <Eye size={12} /> Show All
            </button>
            <button
              onClick={handleBulkHide}
              className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs font-bold flex items-center gap-1"
            >
              <EyeOff size={12} /> Hide All
            </button>
          </div>
        </motion.div>
      )}

      {/* Document List */}
      <div className="space-y-3">
        {filteredDocuments.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-white/10 rounded-2xl">
            <FileText size={48} className="mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 font-bold">No documents yet</p>
            <p className="text-gray-500 text-sm mt-1">Generate your first document using the actions above</p>
          </div>
        ) : (
          filteredDocuments.map((doc: any, index) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white/[0.02] rounded-2xl border border-white/5 hover:border-white/10 transition-colors overflow-hidden"
            >
              <div className="p-4 flex items-center gap-4">
                {/* Checkbox */}
                <button
                  onClick={() => handleSelectDoc(doc.id)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {selectedDocs.includes(doc.id) ? (
                    <CheckSquare size={18} className="text-indigo-400" />
                  ) : (
                    <Square size={18} />
                  )}
                </button>

                {/* Icon */}
                <div className="text-2xl">{getDocIcon(doc.documentType)}</div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-white truncate">{doc.name}</p>
                    {getStatusBadge(doc)}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-400">
                    <span>{getDocLabel(doc.documentType)}</span>
                    <span>•</span>
                    <span>Generated {formatDate(doc.uploadedAt)}</span>
                    {doc.downloadCount > 0 && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Download size={10} /> {doc.downloadCount} downloads
                        </span>
                      </>
                    )}
                  </div>
                </div>

{/* Actions */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleToggleVisibility(doc.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      doc.showInPortal !== false
                        ? 'hover:bg-green-500/10 text-green-400'
                        : 'hover:bg-red-500/10 text-red-400'
                    }`}
                    title={doc.showInPortal !== false ? 'Visible in Client Portal' : 'Hidden from Client Portal'}
                  >
                    {doc.showInPortal !== false ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                  
                  <button
                    onClick={() => handleDownload(doc)}
                    className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                    title="Download"
                  >
                    <Download size={16} />
                  </button>

                  <button
                    onClick={() => handleDeleteDocument(doc.id, doc.name)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                   
                  <button
                    onClick={() => setExpandedDoc(expandedDoc === doc.id ? null : doc.id)}
                    className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                  >
                    <ChevronDown size={16} className={`transition-transform ${expandedDoc === doc.id ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Expanded */}
              <AnimatePresence>
                {expandedDoc === doc.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-white/5 px-4 py-3 bg-black/20"
                  >
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-gray-500">Document ID:</span>
                        <span className="text-gray-300 ml-2 font-mono">{doc.id.slice(0, 20)}...</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Type:</span>
                        <span className="text-gray-300 ml-2">{doc.type}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Uploaded:</span>
                        <span className="text-gray-300 ml-2">{formatDate(doc.uploadedAt)}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Status:</span>
                        <span className="text-gray-300 ml-2">{doc.status || 'Draft'}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default DocumentControl;
