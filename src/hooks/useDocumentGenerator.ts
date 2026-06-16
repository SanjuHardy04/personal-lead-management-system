// FILE: src/hooks/useDocumentGenerator.ts
// Hook for document generation workflow

import { useState, useCallback } from 'react';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';
import { Lead, DocumentType } from '../types';
import { useLeadsStore } from '../store/leadsStore';
import { 
  saveDraftToVault, 
  approveAndStoreDocument, 
  updateDocumentContent,
  getDocumentName 
} from '../utils/vaultManager';
import { fillProposalTemplate, generateProposalText, generateProposalPDF } from '../utils/templates/proposal';
import { fillContractTemplate, generateContractText, generateContractPDF } from '../utils/templates/contract';
import { fillHandoverTemplate, generateHandoverText, generateHandoverPDF } from '../utils/templates/handover';
import { fillClientGuideTemplate, generateClientGuideText, generateClientGuidePDF } from '../utils/templates/clientGuide';
import { generateInvoicePDF } from '../utils/invoiceGenerator';
import { useSettingsStore } from '../store/settingsStore';
import { formatCurrency } from '../utils/calculations';

interface GeneratedDocument {
  vaultId: string;
  name: string;
  content: string;
  pdfBlob: Blob;
  generatedAt: Date;
}

export const useDocumentGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentDocument, setCurrentDocument] = useState<GeneratedDocument | null>(null);
  const [showReview, setShowReview] = useState(false);
  
  const { getLeadById, setPendingDocumentRequest } = useLeadsStore();
  const settings = useSettingsStore.getState().owner;

  const generateDocument = useCallback(async (
    leadId: string,
    documentType: DocumentType
  ): Promise<GeneratedDocument | null> => {
    setIsGenerating(true);
    
    try {
      const lead = getLeadById(leadId);
      if (!lead) {
        throw new Error('Lead not found');
      }

      console.log('Generating document:', { documentType, leadId, clinicName: lead.clinicName });

      let content = '';
      let pdfDoc: jsPDF;

      switch (documentType) {
        case 'proposal':
          content = generateProposalText(fillProposalTemplate(lead));
          pdfDoc = generateProposalPDF(fillProposalTemplate(lead));
          break;
        case 'contract':
          content = generateContractText(fillContractTemplate(lead));
          pdfDoc = generateContractPDF(fillContractTemplate(lead));
          break;
        case 'handover':
          content = generateHandoverText(fillHandoverTemplate(lead));
          pdfDoc = generateHandoverPDF(fillHandoverTemplate(lead));
          break;
        case 'clientguide':
          content = generateClientGuideText(fillClientGuideTemplate(lead));
          pdfDoc = generateClientGuidePDF(fillClientGuideTemplate(lead));
          break;
        case 'invoice_50':
        case 'invoice_100':
          const tempLead = { 
            ...lead, 
            paymentStatus: (documentType === 'invoice_100' ? 'Full Paid' : '50% Paid') as any
          };
          pdfDoc = generateInvoicePDF(tempLead, settings.name, settings.upiId);
          content = `Invoice for ${lead.clinicName}\nAmount: ${lead.dealValue}\nStatus: ${documentType === 'invoice_100' ? 'Full Paid' : '50% Paid'}`;
          break;
        default:
          throw new Error('Unknown document type: ' + documentType);
      }

      console.log('Document content generated successfully');

      const pdfBlob = pdfDoc.output('blob');
      const docName = getDocumentName(documentType, lead.clinicName, new Date());
      
      const vaultId = await saveDraftToVault(leadId, {
        name: docName,
        documentType,
        content,
        pdfBlob
      });

      const generated: GeneratedDocument = {
        vaultId,
        name: docName,
        content,
        pdfBlob,
        generatedAt: new Date()
      };

      setCurrentDocument(generated);
      setShowReview(true);
      return generated;

    } catch (error) {
      console.error('Document generation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Failed to generate document: ${errorMessage}`);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [getLeadById, settings]);

  const editDocument = useCallback(async (newContent: string) => {
    if (!currentDocument) return;

    try {
      await updateDocumentContent(currentDocument.vaultId, newContent);
      setCurrentDocument(prev => prev ? { ...prev, content: newContent } : null);
      toast.success('Document updated');
    } catch (error) {
      console.error('Document edit failed:', error);
      toast.error('Failed to update document');
    }
  }, [currentDocument]);

  const approveDocument = useCallback(async (finalContent?: string) => {
    if (!currentDocument) return;

    try {
      const request = useLeadsStore.getState().pendingDocumentRequest;
      if (!request) {
        throw new Error('No pending document request');
      }

      const contentToApprove = typeof finalContent === 'string' ? finalContent : currentDocument.content;

      await approveAndStoreDocument(
        currentDocument.vaultId,
        request.leadId,
        currentDocument.name,
        request.documentType,
        contentToApprove,
        currentDocument.pdfBlob
      );

      toast.success('Document approved and stored in vault!');
      
      setShowReview(false);
      setCurrentDocument(null);
      setPendingDocumentRequest(null);
      
      return true;
    } catch (error) {
      console.error('Document approval failed:', error);
      toast.error('Failed to approve document');
      return false;
    }
  }, [currentDocument, setPendingDocumentRequest]);

  const saveDraft = useCallback(async () => {
    if (!currentDocument) return;

    try {
      const request = useLeadsStore.getState().pendingDocumentRequest;
      if (request) {
        await updateDocumentContent(currentDocument.vaultId, currentDocument.content);
      }
      
      toast.success('Draft saved');
      setShowReview(false);
      setCurrentDocument(null);
      setPendingDocumentRequest(null);
    } catch (error) {
      console.error('Draft save failed:', error);
      toast.error('Failed to save draft');
    }
  }, [currentDocument, setPendingDocumentRequest]);

  const cancelGeneration = useCallback(() => {
    setShowReview(false);
    setCurrentDocument(null);
    setPendingDocumentRequest(null);
  }, [setPendingDocumentRequest]);

  return {
    isGenerating,
    currentDocument,
    showReview,
    generateDocument,
    editDocument,
    approveDocument,
    saveDraft,
    cancelGeneration,
    setShowReview
  };
};
