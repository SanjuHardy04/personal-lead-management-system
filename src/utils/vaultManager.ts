// FILE: src/utils/vaultManager.ts
// Core vault save/load/approve logic for document management

import { doc, updateDoc, addDoc, collection, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { fileToBase64 } from './vaultUtils';
import { extractSafePortalData } from './portalUtils';

export type DocumentType = 'proposal' | 'contract' | 'handover' | 'invoice_50' | 'invoice_100' | 'clientguide';

export type DocumentStatus = 'draft' | 'pending_review' | 'approved' | 'sent' | 'deleted';

export interface VaultDocument {
  leadId: string;
  name: string;
  mimeType: string;
  size: number;
  data: string;
  uploadedAt: string;
  uploadedAtFormatted: string;
  documentType: DocumentType;
  generatedAt: string;
  generatedAtFormatted: string;
  reviewedAt: string | null;
  reviewedAtFormatted: string | null;
  approvedAt: string | null;
  approvedAtFormatted: string | null;
  sentAt: string | null;
  sentAtFormatted: string | null;
  status: DocumentStatus;
  approvedBy: 'admin' | 'client' | null;
  content: string;
}

export interface LeadDocumentMeta {
  id: string;
  name: string;
  url: string;
  type: 'pdf';
  mimeType: string;
  isLocalFile: boolean;
  uploadedAt: string;
  uploadedAtFormatted: string;
  downloadCount: number;
  documentType: DocumentType;
  status: DocumentStatus;
  approvedAt: string | null;
  showInPortal?: boolean;
  content: string;
}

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

export const formatDateTimeISO = (date: Date): string => {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

export const saveDraftToVault = async (
  leadId: string,
  docData: {
    name: string;
    documentType: DocumentType;
    content: string;
    pdfBlob?: Blob;
  }
): Promise<string> => {
  const now = new Date();
  const vaultId = `vault-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  let data = '';
  let size = 0;
  let mimeType = 'application/pdf';

  if (docData.pdfBlob) {
    data = await fileToBase64(new File([docData.pdfBlob], docData.name, { type: 'application/pdf' }));
    size = docData.pdfBlob.size;
  }

  const vaultRef = await addDoc(collection(db, 'vault_files'), {
    leadId,
    name: docData.name,
    mimeType,
    size,
    data,
    uploadedAt: now.toISOString(),
    uploadedAtFormatted: formatDateTime(now),
    documentType: docData.documentType,
    generatedAt: now.toISOString(),
    generatedAtFormatted: formatDateTime(now),
    reviewedAt: null,
    reviewedAtFormatted: null,
    approvedAt: null,
    approvedAtFormatted: null,
    sentAt: null,
    sentAtFormatted: null,
    status: 'draft',
    approvedBy: null,
    content: docData.content
  });

  return vaultRef.id;
};

export const approveAndStoreDocument = async (
  vaultId: string,
  leadId: string,
  docName: string,
  documentType: DocumentType,
  content: string,
  pdfBlob: Blob
): Promise<void> => {
  const now = new Date();
  const base64Data = await fileToBase64(new File([pdfBlob], docName, { type: 'application/pdf' }));

  await updateDoc(doc(db, 'vault_files', vaultId), {
    status: 'approved',
    approvedAt: now.toISOString(),
    approvedAtFormatted: formatDateTime(now),
    approvedBy: 'admin',
    data: base64Data,
    size: pdfBlob.size,
    content
  });

  const docMeta: LeadDocumentMeta = {
    id: vaultId,
    name: docName,
    url: '',
    type: 'pdf',
    mimeType: 'application/pdf',
    isLocalFile: true,
    uploadedAt: now.toISOString(),
    uploadedAtFormatted: formatDateTime(now),
    downloadCount: 0,
    documentType,
    status: 'approved',
    approvedAt: now.toISOString(),
    showInPortal: true,
    content
  };

  const leadRef = doc(db, 'leads', leadId);
  const leadSnap = await getDoc(leadRef);
  
  if (leadSnap.exists()) {
    const currentDocs = leadSnap.data().documents || [];
    const newDocMeta = {
      documents: [...currentDocs, docMeta]
    };
    await updateDoc(leadRef, newDocMeta);
      
      const leadData = leadSnap.data();
      if (leadData.portalEnabled && leadData.portalToken) {
        const leadWithNewDoc = { ...leadData, ...newDocMeta };
        const safeData = extractSafePortalData(leadWithNewDoc);
        await updateDoc(doc(db, 'public_portals', leadData.portalToken), safeData);
        
        // Verify sync
        const portalDoc = await getDoc(doc(db, 'public_portals', leadData.portalToken));
        if (portalDoc.exists()) {
          const portalData = portalDoc.data();
          const docInPortal = portalData?.documents?.find((d: any) => d.id === vaultId);
          if (!docInPortal) {
            console.warn('Generated doc not in portal, re-syncing...');
            await updateDoc(doc(db, 'public_portals', leadData.portalToken), safeData);
          }
        }
      }
    }
  };

export const updateDocumentContent = async (
  vaultId: string,
  content: string
): Promise<void> => {
  const now = new Date();
  await updateDoc(doc(db, 'vault_files', vaultId), {
    content,
    reviewedAt: now.toISOString(),
    reviewedAtFormatted: formatDateTime(now),
    status: 'pending_review'
  });
};

export const markDocumentAsSent = async (
  vaultId: string,
  leadId: string
): Promise<void> => {
  const now = new Date();
  
  await updateDoc(doc(db, 'vault_files', vaultId), {
    status: 'sent',
    sentAt: now.toISOString(),
    sentAtFormatted: formatDateTime(now)
  });

  const leadRef = doc(db, 'leads', leadId);
  const leadSnap = await getDoc(leadRef);
  
  if (leadSnap.exists()) {
    const currentDocs = leadSnap.data().documents || [];
    const updatedDocs = currentDocs.map((d: LeadDocumentMeta) => 
      d.id === vaultId ? { ...d, status: 'sent' as DocumentStatus } : d
    );
    await updateDoc(leadRef, { documents: updatedDocs });
  }
};

export const deleteDocument = async (
  vaultId: string,
  leadId: string
): Promise<void> => {
  await updateDoc(doc(db, 'vault_files', vaultId), {
    status: 'deleted'
  });

  const leadRef = doc(db, 'leads', leadId);
  const leadSnap = await getDoc(leadRef);
  
  if (leadSnap.exists()) {
    const currentDocs = leadSnap.data().documents || [];
    const updatedDocs = currentDocs.filter((d: LeadDocumentMeta) => d.id !== vaultId);
    await updateDoc(leadRef, { documents: updatedDocs });
  }
};

export const getDocumentName = (
  documentType: DocumentType,
  clinicName: string,
  date: Date
): string => {
  const dateStr = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).replace(/ /g, '');

  const cleanName = clinicName.replace(/[^a-zA-Z0-9]/g, '-');

  const prefixes: Record<DocumentType, string> = {
    proposal: 'Proposal',
    contract: 'Contract',
    handover: 'Handover',
    invoice_50: 'Invoice-50',
    invoice_100: 'Invoice-100',
    clientguide: 'ClientGuide'
  };

  return `${prefixes[documentType]}-${cleanName}-${dateStr}.pdf`;
};