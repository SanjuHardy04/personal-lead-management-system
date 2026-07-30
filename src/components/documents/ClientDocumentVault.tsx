// FILE: src/components/documents/ClientDocumentVault.tsx
// Enhanced Client Document Vault - With Categories, Preview, Activity

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Download, Eye, Search, Clock,
  CheckCircle2, AlertCircle, FileCheck,
  ChevronRight, Loader2
} from 'lucide-react';
import { PortalDocument } from '../../types';
import { downloadVaultFile, formatFileSize } from '../../utils/vaultUtils';
import { formatDate } from '../../utils/dateHelpers';
import { trackDocumentDownload, getTimeAgo } from '../../hooks/useDocumentAnalytics';

interface ClientDocumentVaultProps {
  documents: PortalDocument[];
  accentColor: string;
  leadId: string;
  activities?: Array<{
    id: string;
    documentId: string;
    documentName: string;
    action: 'viewed' | 'downloaded' | 'sent' | 'signed';
    timestamp: string;
  }>;
}

type CategoryType = 'all' | 'proposal' | 'contract' | 'invoice' | 'handover';

export const ClientDocumentVault: React.FC<ClientDocumentVaultProps> = ({
  documents,
  accentColor,
  leadId,
  activities = []
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryType>('all');
  const [previewDoc, setPreviewDoc] = useState<PortalDocument | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const categories: { id: CategoryType; label: string; icon: string; color: string }[] = [
    { id: 'all', label: 'All', icon: '📁', color: '#6B7280' },
    { id: 'proposal', label: 'Proposals', icon: '📝', color: '#8B5CF6' },
    { id: 'contract', label: 'Contracts', icon: '⚖️', color: '#F59E0B' },
    { id: 'invoice', label: 'Invoices', icon: '💳', color: '#EF4444' },
    { id: 'handover', label: 'Handover', icon: '📦', color: '#10B981' },
  ];

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc: any) => {
      const matchesSearch = doc.name?.toLowerCase().includes(searchQuery.toLowerCase());
      // Map invoice filters - check documentType OR name
      const isInvoice = activeCategory === 'invoice' && (
        doc.documentType === 'invoice_50' || 
        doc.documentType === 'invoice_100' ||
        doc.name?.toUpperCase().startsWith('INV-')
      );
      const matchesCategory = activeCategory === 'all' || doc.documentType === activeCategory || isInvoice;
      return matchesSearch && matchesCategory;
    });
  }, [documents, searchQuery, activeCategory]);

  const getCategoryCount = (cat: CategoryType) => {
    if (cat === 'all') return documents.length;
    if (cat === 'invoice') {
      return documents.filter((d: any) => 
        d.documentType === 'invoice_50' || 
        d.documentType === 'invoice_100' ||
        d.name?.toUpperCase().startsWith('INV-')
      ).length;
    }
    return documents.filter((d: any) => d.documentType === cat).length;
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

  const getCategoryLabel = (type: string) => {
    switch (type) {
      case 'proposal': return 'Proposal';
      case 'contract': return 'Contract';
      case 'handover': return 'Handover';
      case 'invoice_50': return 'Invoice 50%';
      case 'invoice_100': return 'Invoice 100%';
      default: return 'Document';
    }
  };

  const handleDownload = async (doc: PortalDocument) => {
    if (downloadingId) return;
    
    setDownloadingId(doc.id);
    try {
      const fileName = doc.name;
      await downloadVaultFile(doc.id, fileName, doc.mimeType);
      await trackDocumentDownload(leadId, doc.id, doc.name);
      setDownloadedId(doc.id);
      setTimeout(() => setDownloadedId(null), 1400);
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setDownloadingId(null);
    }
  };

  const recentActivities = useMemo(() => {
    return activities.slice(0, 5);
  }, [activities]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div
          className="p-2.5 rounded-xl bg-white/5 border border-white/10"
          style={{ color: accentColor }}
        >
          <FileCheck size={20} />
        </div>
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-white">
            Secure Document Vault
          </h3>
          <p className="text-[10px] text-gray-400">
            {documents.length} document{documents.length !== 1 ? 's' : ''} available
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search documents..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
        />
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <motion.button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === cat.id
                ? 'bg-white/10 border border-white/20'
                : 'bg-white/[0.02] border border-transparent hover:border-white/10'
            }`}
            style={{
              color: activeCategory === cat.id ? accentColor : '#9CA3AF',
              borderColor: activeCategory === cat.id ? `${accentColor}40` : 'transparent'
            }}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
              <span 
                className="px-1.5 py-0.5 rounded text-[10px]"
                style={{ 
                background: activeCategory === cat.id ? `${accentColor}20` : 'rgba(255,255,255,0.1)',
                color: activeCategory === cat.id ? accentColor : '#6B7280'
              }}
            >
                <motion.span key={`${cat.id}-${getCategoryCount(cat.id)}`} initial={{ scale: 0.8, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }}>
                  {getCategoryCount(cat.id)}
                </motion.span>
              </span>
          </motion.button>
        ))}
      </div>

      {/* Document Grid */}
      {filteredDocuments.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-white/5 rounded-3xl">
          <AlertCircle size={40} className="mx-auto mb-4 text-gray-600" />
          <p className="text-sm font-bold text-gray-500">No documents found</p>
          <p className="text-xs text-gray-600 mt-1">
            {searchQuery ? 'Try a different search term' : 'Documents will appear here when shared'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDocuments.map((doc, index) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2, scale: 1.005 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white/[0.03] rounded-2xl border border-white/5 hover:border-white/10 transition-colors overflow-hidden"
            >
              <div className="p-4 flex items-center gap-4">
                {/* Icon */}
                <div 
                  className="text-2xl w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${accentColor}15` }}
                >
                  {getDocIcon(doc.documentType || doc.type)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">{typeof doc.name === 'string' ? doc.name : (typeof doc.name === 'object' && doc.name !== null ? JSON.stringify(doc.name) : String(doc.name || ''))}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span 
                      className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                      style={{ 
                        background: `${accentColor}15`, 
                        color: accentColor 
                      }}
                    >
                      {getCategoryLabel(typeof doc.documentType === 'string' ? doc.documentType : (typeof doc.type === 'string' ? doc.type : ''))}
                    </span>
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">
                      <Clock size={10} />
                      {formatDate(doc.uploadedAt)}
                    </span>
                  </div>
                </div>

                {/* Download Button */}
                <motion.button
                  onClick={() => handleDownload(doc)}
                  disabled={downloadingId === doc.id}
                  whileHover={{ scale: downloadingId === doc.id ? 1 : 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest flex items-center gap-2 transition-all"
                  style={{
                    background: downloadingId === doc.id ? `${accentColor}50` : `${accentColor}15`,
                    color: accentColor,
                    border: `1px solid ${accentColor}30`
                  }}
                >
                  {downloadingId === doc.id ? (
                    <>
                      <Loader2 size={12} className="animate-spin" />
                      Downloading...
                    </>
                  ) : (
                    <>
                      {downloadedId === doc.id ? <CheckCircle2 size={12} /> : <Download size={12} />}
                      {downloadedId === doc.id ? 'Saved' : 'Download'}
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Activity Log */}
      {recentActivities.length > 0 && (
        <div className="mt-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
            <Clock size={12} /> Recent Activity
          </h4>
          <div className="space-y-2">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-3 text-xs text-gray-400"
              >
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ background: accentColor }}
                />
                <span className="flex-1">
                  You {activity.action === 'downloaded' ? 'downloaded' : 'viewed'}{' '}
                  <span className="text-gray-300">{typeof activity.documentName === 'string' ? activity.documentName : String(activity.documentName || '')}</span>
                </span>
                <span className="text-gray-500">{getTimeAgo(activity.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview Modal */}
      <AnimatePresence>
        {previewDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setPreviewDoc(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 rounded-2xl w-full max-w-4xl h-[80vh] overflow-hidden border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-bold text-white">{typeof previewDoc.name === 'string' ? previewDoc.name : String(previewDoc.name || '')}</h3>

                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  ×
                </button>
              </div>
              <div className="p-8 text-center text-gray-400">
                PDF Preview would appear here
                <br />
                <span className="text-sm">(PDF preview integration)</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClientDocumentVault;
