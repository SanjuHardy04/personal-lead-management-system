import { create } from 'zustand';
import { Lead, FilterState, PaymentStatus, DocumentGenerationRequest, DocumentType } from '../types';
import { calculatePriorityScore, calculateRevenue, getWAName } from '../utils/calculations';
import { NEXT_ACTIONS, PAYMENT_SYNC } from '../constants/constants';
import { useSettingsStore } from './settingsStore';
import { generatePortalToken, getMilestonesForStatus, DEFAULT_MILESTONES, extractSafePortalData } from '../utils/portalUtils';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { mimeToDocType, fileToBase64, VAULT_MAX_BYTES } from '../utils/vaultUtils';
import { analyzeLead } from '../utils/aiUtils';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy,
  writeBatch,
  getDocs,
  setDoc
} from 'firebase/firestore';

import { PortalDocument, PortalVisitLog } from '../types';

const getStaleDays = () => useSettingsStore.getState().timing.staleDays ?? 7;

interface LeadsState {
  leads: Lead[];
  filters: FilterState;
  loading: boolean;
  pendingDocumentRequest: DocumentGenerationRequest | null;
  
  syncLeads: () => () => void;
  addLead: (lead: Omit<Lead, 'id' | 'dateAdded' | 'priority' | 'revenue' | 'waName' | 'nextAction' | 'archived' | 'contactCount' | 'lastContact' | 'paymentStatus' | 'aiScore'>) => Promise<void>;
  updateLead: (id: string, changes: Partial<Lead>) => Promise<void>;
  updateStatus: (id: string, newStatus: string) => Promise<void>;
  bulkMarkDead: (ids: string[]) => Promise<number>;
  deleteLead: (id: string) => Promise<void>;
  archiveLead: (id: string, reason: string) => Promise<void>;
  reactivateLead: (id: string) => Promise<void>;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;
  importLeads: (leads: Lead[]) => Promise<void>;
  clearLeads: () => Promise<void>;
  logContact: (id: string) => Promise<void>;
  // ─── Elite Features: Masterpiece Logic ───────────────────────────────────────
  addPortalLog: (id: string, log: Omit<PortalVisitLog, 'timestamp'>) => Promise<void>;
  addPortalDocument: (id: string, doc: Omit<PortalDocument, 'id' | 'uploadedAt' | 'downloadCount'>) => Promise<void>;
  uploadVaultFile: (leadId: string, file: File) => Promise<void>;
  updatePortalColor: (id: string, color: string) => Promise<void>;
  regeneratePortalToken: (id: string) => Promise<void>;
  togglePortalLock: (id: string) => Promise<void>;
  resetLeads: () => void;
  // ─── Document System ──────────────────────────────────────────────────────────
  setPendingDocumentRequest: (request: DocumentGenerationRequest | null) => void;
  getLeadById: (id: string) => Lead | undefined;
  toggleDocumentPortalVisibility: (leadId: string, docId: string) => Promise<void>;
  deleteDocument: (leadId: string, docId: string) => Promise<void>;
}

const initialFilters: FilterState = {
  search: '',
  statuses: [],
  cities: [],
  projectTypes: [],
  sources: [],
  scope: [],
  priorityRange: [0, 100],
};

/**
 * ⚡ Atomic Sync Engine
 * Synchronizes lead data to the public portals collection for client access.
 */
async function syncToPublicPortal(updated: any, oldLead?: any) {
  if (updated.portalEnabled && updated.portalToken) {
    const upiId = useSettingsStore.getState().owner.upiId;
    
    // 🛡️ Rescue Pulse: 10s Timeout to prevent background sync hangs
    const syncOp = setDoc(
      doc(db, 'public_portals', updated.portalToken), 
      extractSafePortalData(updated, upiId)
    );
    
    const timeout = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Sync Timeout: Firestore taking too long to respond.')), 10000)
    );

    try {
      await Promise.race([syncOp, timeout]);
      console.log('✅ Portal Sync: Success');
    } catch (err) {
      console.warn('⚠️ Portal Sync: Latency Alert or Permission Issue. Data saved locally but public portal update delayed.', err);
      // We DON'T throw here, so the main lead update finishes successfully
    }
  } else if (!updated.portalEnabled && oldLead?.portalEnabled && oldLead?.portalToken) {
    await deleteDoc(doc(db, 'public_portals', oldLead.portalToken)).catch(e => console.warn('Failed to delete portal replica', e));
  }
}

export const useLeadsStore = create<LeadsState>((set, get) => ({
  leads: [],
  filters: initialFilters,
  loading: true,
  pendingDocumentRequest: null,

  syncLeads: () => {
    set({ loading: true });
    const q = query(collection(db, 'leads'), orderBy('dateAdded', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const leads = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
      })) as Lead[];
      set({ leads, loading: false });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'leads');
      set({ loading: false });
    });

    return unsubscribe;
  },

  addLead: async (leadData) => {
    const now = new Date().toISOString();
    const waName = getWAName(leadData.clinicName, leadData.doctorName);
    const nextAction = NEXT_ACTIONS[leadData.status] || '';
    
    const portalToken = generatePortalToken();
    const milestones = getMilestonesForStatus(DEFAULT_MILESTONES);

    const newLead: Omit<Lead, 'id'> = {
      ...leadData,
      dateAdded: now,
      lastContact: now,
      contactCount: 0,
      priority: 0,
      revenue: 0,
      waName,
      nextAction,
      archived: false,
      paymentStatus: 'Pending',
      // Portal defaults
      portalToken,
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
      milestones,
      documents: [],
      portalTotalViews: 0,
    };

    newLead.priority = calculatePriorityScore(newLead as Lead, getStaleDays());
    newLead.revenue = calculateRevenue(newLead.dealValue, newLead.status);

    try {
      // Phase 13: AI Lead Intelligence
      let aiAnalysis = null;
      if (newLead.notes && newLead.notes.length > 10) {
        try {
          aiAnalysis = await analyzeLead(newLead.notes);
        } catch (err) {
          console.error('AI Analysis failed:', err);
        }
      }

      await addDoc(collection(db, 'leads'), {
        ...newLead,
        aiScore: aiAnalysis ? aiAnalysis.score : 'Medium',
        aiAnalysis: aiAnalysis
      });

      // 📢 Boss Alert: New Lead
      try {
        const message = `✨ *New Lead Added* ✨\n\n` +
          `Client: *${newLead.clinicName}*\n` +
          `Source: *${newLead.source}*\n` +
          `Value: *₹${newLead.dealValue}*\n\n` +
          `Check the dashboard to start the outreach.`;
        
        fetch('/api/notify/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message })
        });
      } catch (err) {
        console.error('Telegram lead alert failed:', err);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'leads');
      throw error;
    }
  },

  updateLead: async (id, changes) => {
    const lead = get().leads.find(l => l.id === id);
    if (!lead) return;

    const updated = { ...lead, ...changes };
    
    if (changes.status || changes.deadline || changes.lastContact) {
      updated.priority = calculatePriorityScore(updated, getStaleDays());
    }
    
    if (changes.status || changes.dealValue) {
      updated.revenue = calculateRevenue(updated.dealValue, updated.status);
      const sync = PAYMENT_SYNC[updated.status];
      if (sync) {
        updated.paymentStatus = sync.paymentStatus as PaymentStatus;
      }
    }

    // When paymentStatus is changed directly from the Financials dropdown,
    // keep revenue consistent so the invoice never shows contradictory numbers.
    if (changes.paymentStatus && !changes.status) {
      const deal = updated.dealValue || 0;
      if (changes.paymentStatus === 'Full Paid')  updated.revenue = deal;
      if (changes.paymentStatus === '50% Paid')   updated.revenue = Math.round(deal * 0.5);
      if (changes.paymentStatus === 'Pending')     updated.revenue = 0;
      if (changes.paymentStatus === 'Refunded')    updated.revenue = 0;
    }

    if ((changes.clinicName || changes.doctorName) && !('waName' in changes)) {
      updated.waName = getWAName(updated.clinicName, updated.doctorName);
    }

    const { id: _, ...dataToUpdate } = updated;

    // 🛡️ Masterpiece Numeric Shielding: Prevent NaN/Infinity crashes
    if (dataToUpdate.dealValue !== undefined) dataToUpdate.dealValue = Number(dataToUpdate.dealValue) || 0;
    if (dataToUpdate.revenue !== undefined) dataToUpdate.revenue = Number(dataToUpdate.revenue) || 0;

    try {
      await updateDoc(doc(db, 'leads', id), dataToUpdate);
      await syncToPublicPortal(updated, lead);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
      throw error;
    }
  },

  updateStatus: async (id, newStatus) => {
    const lead = get().leads.find(l => l.id === id);
    if (!lead) return;

    const now = new Date().toISOString();
    const updatedMilestones = getMilestonesForStatus(lead.milestones || DEFAULT_MILESTONES);

    const updated: Lead = {
      ...lead,
      status: newStatus,
      lastContact: now,
      contactCount: lead.contactCount + 1,
      nextAction: NEXT_ACTIONS[newStatus] || lead.nextAction,
      milestones: updatedMilestones,
    };

    if (newStatus === 'Dead') {
      updated.archived = true;
      updated.archivedAt = now;
      updated.archiveReason = 'Auto-archived when status changed to Dead';
    }

    updated.priority = calculatePriorityScore(updated, getStaleDays());
    updated.revenue = calculateRevenue(updated.dealValue, updated.status);

    const sync = PAYMENT_SYNC[newStatus];
    if (sync) {
      updated.paymentStatus = sync.paymentStatus as PaymentStatus;
    }

    if (newStatus === 'Paid 50%' && !updated.invoiceNumber) {
      updated.invoiceNumber = `INV-${Date.now().toString().slice(-4)}`;
    }

    const { id: _, ...dataToUpdate } = updated;

    try {
      await updateDoc(doc(db, 'leads', id), dataToUpdate);
      await syncToPublicPortal(updated, lead);
      
      const documentTriggers: Record<string, DocumentType> = {
        'Proposal Sent': 'proposal',
        'Contract Sent': 'contract',
        'Full Paid': 'handover',
      };
      
      const docType = documentTriggers[newStatus];
      if (docType) {
        set({ pendingDocumentRequest: {
          leadId: id,
          clinicName: lead.clinicName,
          doctorName: lead.doctorName,
          documentType: docType,
          triggerStatus: lead.status,
          targetStatus: newStatus
        }});
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
      throw error;
    }
  },

  bulkMarkDead: async (ids) => {
    if (ids.length === 0) return 0;

    const leadsById = new Map(get().leads.map((lead) => [lead.id, lead]));
    const now = new Date().toISOString();
    const batch = writeBatch(db);
    let updatedCount = 0;

    for (const id of ids) {
      const lead = leadsById.get(id);
      if (!lead || lead.archived) continue;

      const updated: Lead = {
        ...lead,
        status: 'Dead',
        archived: true,
        archivedAt: now,
        archiveReason: 'Auto-archived when status changed to Dead',
        lastContact: now,
        contactCount: (lead.contactCount || 0) + 1,
        nextAction: NEXT_ACTIONS.Dead || lead.nextAction,
      };

      updated.priority = calculatePriorityScore(updated, getStaleDays());
      updated.revenue = calculateRevenue(updated.dealValue, updated.status);

      const sync = PAYMENT_SYNC.Dead;
      if (sync) {
        updated.paymentStatus = sync.paymentStatus as PaymentStatus;
      }

      const { id: _, ...dataToUpdate } = updated;
      batch.update(doc(db, 'leads', id), dataToUpdate);
      updatedCount += 1;
    }

    if (updatedCount === 0) return 0;

    try {
      await batch.commit();
      return updatedCount;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'leads/bulk-mark-dead');
      throw error;
    }
  },

  deleteLead: async (id) => {
    try {
      await deleteDoc(doc(db, 'leads', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `leads/${id}`);
      throw error;
    }
  },

  archiveLead: async (id, reason) => {
    const lead = get().leads.find(l => l.id === id);
    try {
      await updateDoc(doc(db, 'leads', id), {
        archived: true,
        archiveReason: reason,
        archivedAt: new Date().toISOString()
      });

      // 📢 Boss Alert: Archive Action
      if (lead) {
        try {
          const message = `📦 *Lead Archived* 📦\n\n` +
            `Client: *${lead.clinicName}*\n` +
            `Reason: *${reason}*\n\n` +
            `The pipeline is now cleaner.`;
          
          fetch('/api/notify/telegram', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
          });
        } catch (err) {
          console.error('Telegram archive alert failed:', err);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
      throw error;
    }
  },

  reactivateLead: async (id) => {
    const oldLead = get().leads.find(l => l.id === id);
    if (!oldLead) return;

    const now = new Date().toISOString();
    const newLead: Omit<Lead, 'id'> = {
      ...oldLead,
      dateAdded: now,
      lastContact: now,
      status: 'Interested',
      source: 'Repeat Client',
      referredBy: oldLead.id,
      archived: false,
      archiveReason: undefined,
      archivedAt: undefined,
      revenue: 0,
      paymentStatus: 'Pending',
    };
    newLead.priority = calculatePriorityScore(newLead as Lead, getStaleDays());

    try {
      await addDoc(collection(db, 'leads'), newLead);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'leads');
      throw error;
    }
  },

  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters }
  })),

  clearFilters: () => set({ filters: initialFilters }),

  importLeads: async (newLeads) => {
    const batch = writeBatch(db);
    newLeads.forEach(lead => {
      const { id, ...data } = lead;
      const docRef = doc(collection(db, 'leads'));
      batch.set(docRef, data);
    });
    
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'leads/batch');
      throw error;
    }
  },

  clearLeads: async () => {
    const batch = writeBatch(db);
    const snapshot = await getDocs(collection(db, 'leads'));
    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    try {
      await batch.commit();
      set({ filters: initialFilters });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'leads/batch');
      throw error;
    }
  },

  logContact: async (id) => {
    const lead = get().leads.find(l => l.id === id);
    if (!lead) return;

    const now = new Date().toISOString();
    const updated = {
      ...lead,
      lastContact: now,
      contactCount: lead.contactCount + 1
    };
    
    updated.priority = calculatePriorityScore(updated, getStaleDays());

    const { id: _, ...dataToUpdate } = updated;

    try {
      await updateDoc(doc(db, 'leads', id), dataToUpdate);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
      throw error;
    }
  },

  addPortalLog: async (id, logData) => {
    const lead = get().leads.find(l => l.id === id);
    if (!lead) return;

    const log: PortalVisitLog = {
      ...logData,
      timestamp: new Date().toISOString()
    };

    const updatedLogs = [log, ...(lead.portalVisitLog || [])].slice(0, 50);
    const totalViews = (lead.portalTotalViews || 0) + 1;

    try {
      await updateDoc(doc(db, 'leads', id), {
        portalVisitLog: updatedLogs,
        portalTotalViews: totalViews,
        portalLastSeen: log.timestamp
      });
      
      // Feature A: Log to global activity feed for Dashboard
      await addDoc(collection(db, 'portal_activities'), {
        leadId: id,
        clinicName: lead.clinicName,
        type: 'VISIT',
        title: 'Client Viewed Portal',
        message: `${lead.doctorName ? `Dr. ${lead.doctorName}` : lead.clinicName} from ${log.region || 'Unknown'} just opened their dashboard.`,
        timestamp: log.timestamp,
        icon: 'Eye'
      });

      // 📢 REAL-TIME SURVEILLANCE: Telegram Alert Pulse
      try {
        const statusEmoji = lead.status.includes('Paid') ? '💰' : lead.status.includes('Contract') ? '📜' : '🛡️';
        const priorityStars = '⭐'.repeat(Math.ceil((lead.priority || 0) / 20));
        const message = `🚀 *Masterpiece Portal Alert* ${statusEmoji}\n\n` +
          `Client: *${lead.clinicName}*${lead.doctorName ? `\nDr. ${lead.doctorName}` : ''}\n` +
          `Status: *${lead.status}*\n` +
          `Priority: ${priorityStars}\n` +
          `Device: ${log.device || 'Unknown'}\n\n` +
          `[Open Dashboard](${window.location.origin}/)`;
        fetch('/api/notify/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message })
        });
      } catch (err) {
        console.error('Telegram visitor alert failed:', err);
      }
    } catch (error) {
      console.error('Failed to log portal activity:', error);
    }
  },

  addPortalDocument: async (id, docData) => {
    const lead = get().leads.find(l => l.id === id);
    if (!lead) return;

    const newDoc: PortalDocument = {
      ...docData,
      id: `doc-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
      downloadCount: 0
    };

    const updatedDocs = [...(lead.documents || []), newDoc];
    const updatedLead = { ...lead, documents: updatedDocs };

    // ⚡ INSTANT ATOMIC SYNC: Update local state immediately for 0ms UI delay
    set((state) => ({
      leads: state.leads.map(l => l.id === id ? updatedLead : l)
    }));

    try {
      const docRef = doc(db, 'leads', id);
      await updateDoc(docRef, { documents: updatedDocs });
      await syncToPublicPortal(updatedLead, lead);

      await addDoc(collection(db, 'portal_activities'), {
        leadId: id,
        clinicName: lead.clinicName,
        type: 'DOCUMENT',
        title: 'Document Vault Updated',
        message: `A new file "${newDoc.name}" was shared with ${lead.clinicName}.`,
        timestamp: new Date().toISOString(),
        icon: 'FileText'
      });
      console.log('✅ Document synced to Vault:', newDoc.name);
    } catch (error) {
      console.error('❌ Failed to add document:', error);
      throw error; // Re-throw so the UI toast turns red
    }
  },

  uploadVaultFile: async (leadId, file) => {
    const lead = get().leads.find(l => l.id === leadId);
    if (!lead) throw new Error('Lead not found');
    if (file.size > VAULT_MAX_BYTES) {
      throw new Error(`File too large. Max allowed size is ${(VAULT_MAX_BYTES / 1024).toFixed(0)} KB.`);
    }

    const base64 = await fileToBase64(file);

    const fileDocRef = await addDoc(collection(db, 'vault_files'), {
      leadId,
      name: file.name,
      mimeType: file.type,
      size: file.size,
      data: base64,
      isLocalFile: true,
      uploadedAt: new Date().toISOString(),
      status: 'approved'
    });

    // Metadata entry - auto-detect documentType from filename
    const isInvoice = file.name.toLowerCase().startsWith('inv-') || file.name.toLowerCase().includes('invoice');
    const isContract = file.name.toLowerCase().startsWith('contract') || file.name.toLowerCase().includes('contract');
    const isHandover = file.name.toLowerCase().startsWith('handover') || file.name.toLowerCase().includes('handover');
    const docType = isInvoice ? 'invoice_50' : (isContract ? 'contract' : (isHandover ? 'handover' : undefined));
    
    const newDoc: PortalDocument = {
      id: fileDocRef.id,
      name: file.name,
      url: '',
      type: mimeToDocType(file.type),
      isLocalFile: true,
      mimeType: file.type,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      downloadCount: 0,
      status: 'approved',
      showInPortal: true,
      documentType: docType,
    };

    const updatedDocs = [...(lead.documents || []), newDoc];
    const updatedLead = { ...lead, documents: updatedDocs };

    set(state => ({
      leads: state.leads.map(l => l.id === leadId ? updatedLead : l),
    }));

    await updateDoc(doc(db, 'leads', leadId), { documents: updatedDocs });

    // Sync to portal
    if (lead.portalEnabled && lead.portalToken) {
      await syncToPublicPortal(updatedLead, lead);
    }

    // Activity log
    await addDoc(collection(db, 'portal_activities'), {
      leadId,
      clinicName: lead.clinicName,
      type: 'DOCUMENT',
      title: 'Document Uploaded',
      message: `"${file.name}" uploaded`,
      timestamp: new Date().toISOString(),
      icon: 'FileText',
    });
  },

  updatePortalColor: async (id, color) => {
    const lead = get().leads.find(l => l.id === id);
    if (!lead) return;

    try {
      await updateDoc(doc(db, 'leads', id), { portalPrimaryColor: color });
      await syncToPublicPortal({ ...lead, portalPrimaryColor: color }, lead);
    } catch (err) {
      console.error('Portal color sync failed:', err);
    }
  },


  regeneratePortalToken: async (id) => {
    const lead = get().leads.find(l => l.id === id);
    if (!lead) return;

    const oldToken = lead.portalToken;
    const newToken = generatePortalToken();

    try {
      await updateDoc(doc(db, 'leads', id), { portalToken: newToken });
      if (oldToken) {
        await deleteDoc(doc(db, 'public_portals', oldToken));
      }
      await syncToPublicPortal({ ...lead, portalToken: newToken }, lead);
    } catch (error) {
      console.error('Failed to regenerate portal token:', error);
      throw error;
    }
  },

  togglePortalLock: async (id) => {
    const lead = get().leads.find(l => l.id === id);
    if (!lead) return;

    const isLocked = !lead.portalLocked;

    try {
      await updateDoc(doc(db, 'leads', id), { portalLocked: isLocked });
      await syncToPublicPortal({ ...lead, portalLocked: isLocked }, lead);
    } catch (error) {
      console.error('Failed to toggle portal lock:', error);
      throw error;
    }
  },
  
  resetLeads: () => set({ leads: [], loading: false, filters: initialFilters }),
  
  setPendingDocumentRequest: (request) => set({ pendingDocumentRequest: request }),
  
  getLeadById: (id) => get().leads.find(l => l.id === id),
  
  toggleDocumentPortalVisibility: async (leadId, docId) => {
    const lead = get().leads.find(l => l.id === leadId);
    if (!lead || !lead.documents) return;

    const updatedDocs = lead.documents.map((d: any) => 
      d.id === docId ? { ...d, showInPortal: !d.showInPortal } : d
    );

    try {
      await updateDoc(doc(db, 'leads', leadId), { documents: updatedDocs });
      await syncToPublicPortal({ ...lead, documents: updatedDocs }, lead);
    } catch (error) {
      console.error('Failed to toggle document visibility:', error);
      throw error;
    }
  },

  deleteDocument: async (leadId, docId) => {
    const lead = get().leads.find(l => l.id === leadId);
    if (!lead || !lead.documents) return;

    const docToDelete = lead.documents.find((d: any) => d.id === docId);
    if (!docToDelete) return;

    const updatedDocs = lead.documents.filter((d: any) => d.id !== docId);

    try {
      // Delete from leads
      await updateDoc(doc(db, 'leads', leadId), { documents: updatedDocs });
      
      // Delete from vault_files if it's a local file
      if (docToDelete.isLocalFile) {
        await deleteDoc(doc(db, 'vault_files', docId));
      }
      
      // Sync to public portal
      await syncToPublicPortal({ ...lead, documents: updatedDocs }, lead);
      
      // Update local state
      set(state => ({
        leads: state.leads.map(l => l.id === leadId ? { ...l, documents: updatedDocs } : l),
      }));
    } catch (error) {
      console.error('Failed to delete document:', error);
      throw error;
    }
  },
}));
