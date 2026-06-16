// FILE: src/components/documents/BossAlert.tsx
// Auto-prompt component when document should be generated

import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Scale, Package, Receipt, FileCheck } from 'lucide-react';
import { DocumentType, DocumentGenerationRequest } from '../../types';

interface BossAlertProps {
  isOpen: boolean;
  request: DocumentGenerationRequest | null;
  onConfirm: () => void;
  onSkip: () => void;
  onClose: () => void;
}

const documentConfig: Record<DocumentType, {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}> = {
  proposal: {
    icon: <FileText className="w-8 h-8" />,
    title: 'Generate Proposal',
    description: 'Create a professional proposal for this client',
    color: 'indigo'
  },
  contract: {
    icon: <Scale className="w-8 h-8" />,
    title: 'Generate Contract',
    description: 'Create the service agreement contract',
    color: 'orange'
  },
  handover: {
    icon: <Package className="w-8 h-8" />,
    title: 'Generate Handover',
    description: 'Create the project handover document',
    color: 'green'
  },
  invoice_50: {
    icon: <Receipt className="w-8 h-8" />,
    title: 'Generate Invoice (50%)',
    description: 'Create the 50% payment invoice',
    color: 'blue'
  },
  invoice_100: {
    icon: <FileCheck className="w-8 h-8" />,
    title: 'Generate Invoice (100%)',
    description: 'Create the full payment invoice',
    color: 'purple'
  },
  clientguide: {
    icon: <FileText className="w-8 h-8" />,
    title: 'Generate Client Guide',
    description: 'Create the website control guide for this client',
    color: 'teal'
  }
};

const colorClasses: Record<string, { bg: string; text: string; border: string; icon: string }> = {
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200', icon: 'bg-indigo-100' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200', icon: 'bg-orange-100' },
  green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200', icon: 'bg-green-100' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', icon: 'bg-blue-100' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200', icon: 'bg-purple-100' },
  teal: { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200', icon: 'bg-teal-100' }
};

export const BossAlert = ({ isOpen, request, onConfirm, onSkip, onClose }: BossAlertProps) => {
  if (!request) return null;

  const config = documentConfig[request.documentType];
  const colors = colorClasses[config.color];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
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
            <div className={`bg-white rounded-2xl shadow-2xl max-w-md w-full ${colors.border} border-2`}>
              <div className={`p-6 ${colors.bg} rounded-t-2xl`}>
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-xl ${colors.icon}`}>
                    <div className={colors.text}>{config.icon}</div>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-black/10 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {config.title}
                </h2>
                <p className="text-gray-600 mb-1">
                  Client: <span className="font-semibold">{request.clinicName}</span>
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  Status: {request.triggerStatus} → {request.targetStatus}
                </p>
                <p className="text-gray-700 mb-6">
                  {config.description}
                </p>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
                  <p className="text-sm text-amber-800">
                    <span className="font-semibold">Boss Alert:</span> After generation, you'll be able to review and edit before approving.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={onSkip}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
                  >
                    Later
                  </button>
                  <button
                    onClick={onConfirm}
                    className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Generate Now
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default BossAlert;