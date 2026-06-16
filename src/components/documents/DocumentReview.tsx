// FILE: src/components/documents/DocumentReview.tsx
// Review & edit screen before document approval

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit2, Check, Save, Eye, FileText, Clock, CheckCircle } from 'lucide-react';
import { DocumentType } from '../../types';

const formatDateTime = (date: Date): string => {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

interface DocumentReviewProps {
  isOpen: boolean;
  documentType: DocumentType;
  clinicName: string;
  generatedAt: Date;
  content: string;
  onEdit: (newContent: string) => Promise<void>;
  onApprove: (finalContent: string) => void;
  onSaveDraft: () => void;
  onClose: () => void;
  isGenerating?: boolean;
}

const documentTitles: Record<DocumentType, string> = {
  proposal: 'Proposal',
  contract: 'Contract',
  handover: 'Handover Document',
  invoice_50: 'Invoice (50%)',
  invoice_100: 'Invoice (100%)',
  clientguide: 'Client Guide'
};

export const DocumentReview = ({
  isOpen,
  documentType,
  clinicName,
  generatedAt,
  content,
  onEdit,
  onApprove,
  onSaveDraft,
  onClose,
  isGenerating
}: DocumentReviewProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [lineContent, setLineContent] = useState('');

  useEffect(() => {
    setEditedContent(content);
  }, [content]);

  const lines = editedContent.split('\n').filter(line => line.trim());

  const handleLineEdit = (index: number, text: string) => {
    const newLines = [...lines];
    newLines[index] = text;
    setEditedContent(newLines.join('\n'));
    setSelectedLine(null);
    setLineContent('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div className="bg-bg-card border border-border-subtle rounded-2xl shadow-2xl max-w-4xl w-full h-[90vh] flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-border-subtle flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-accent/15 rounded-xl">
                  <FileText className="w-6 h-6 text-indigo-600" />
                </div>
              <div>
                <h2 className="text-xl font-bold text-text-primary">
                  {documentTitles[documentType]} - {clinicName}
                </h2>
                <div className="flex items-center gap-4 text-sm text-text-muted mt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Generated: {formatDateTime(generatedAt)}
                  </span>
                  <span className="px-2 py-0.5 bg-amber-500/15 text-amber-300 rounded-full text-xs font-medium">
                    Review Required
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
                <X className="w-5 h-5 text-text-muted" />
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-auto p-6">
            {isGenerating ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="animate-spin w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-text-muted">Generating document...</p>
                </div>
              </div>
            ) : isEditing ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-text-primary">Edit Content</h3>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="text-sm text-accent hover:text-accent/80"
                  >
                    Done Editing
                  </button>
                </div>
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full h-96 p-4 border border-border-subtle bg-bg-app text-text-primary rounded-xl font-mono text-sm resize-none focus:ring-2 focus:ring-accent focus:border-transparent"
                  placeholder="Edit document content..."
                />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-text-primary">Document Content</h3>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-3 py-2 bg-accent/15 text-accent rounded-lg hover:bg-accent/25 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit All
                  </button>
                </div>
                <div className="bg-bg-app rounded-xl p-4 space-y-1 border border-border-subtle">
                  {lines.map((line, index) => (
                    <div key={index} className="group flex items-start gap-2">
                      <span className="text-xs text-text-dim w-6 text-right pt-1 select-none">
                        {index + 1}
                      </span>
                      <div className="flex-1 relative">
                        <p className={`text-sm font-mono leading-relaxed ${
                          line.startsWith('#') || line.startsWith('===') 
                            ? 'font-bold text-text-primary' 
                            : line.startsWith('---') 
                              ? 'text-text-dim' 
                              : 'text-text-muted'
                        }`}>
                          {line}
                        </p>
                        <button
                          onClick={() => {
                            setSelectedLine(index);
                            setLineContent(line);
                          }}
                           className="absolute right-2 top-1 p-1 bg-bg-card border border-border-subtle rounded opacity-0 group-hover:opacity-100 hover:bg-bg-hover transition-all"
                        >
                           <Edit2 className="w-3 h-3 text-text-muted" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-border-subtle flex items-center justify-between bg-bg-app rounded-b-2xl">
            <div className="flex items-center gap-2 text-sm text-text-muted">
              <Eye className="w-4 h-4" />
              <span>Review before approving</span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onSaveDraft}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-100 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  Save Draft
                </span>
              </button>
              <button
                onClick={async () => {
                  await onEdit(editedContent);
                  onApprove(editedContent);
                }}
                className="px-6 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Approve & Store
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Line Edit Modal */}
        <AnimatePresence>
          {selectedLine !== null && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-[60]"
                onClick={() => setSelectedLine(null)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] bg-bg-card border border-border-subtle rounded-xl shadow-2xl w-full max-w-lg p-6"
              >
                <h3 className="font-semibold text-text-primary mb-4">Edit Line {selectedLine + 1}</h3>
                <textarea
                  value={lineContent}
                  onChange={(e) => setLineContent(e.target.value)}
                  className="w-full h-32 p-3 border border-border-subtle bg-bg-app text-text-primary rounded-lg font-mono text-sm resize-none focus:ring-2 focus:ring-accent focus:border-transparent mb-4"
                />
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setSelectedLine(null)}
                    className="px-4 py-2 border border-border-subtle text-text-muted rounded-lg hover:bg-bg-hover"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleLineEdit(selectedLine, lineContent)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                  >
                    Save Line
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
};

export default DocumentReview;
