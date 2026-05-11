// FILE: src/hooks/useDocumentAnalytics.ts
// Track document analytics - downloads, views, activity

import { doc, updateDoc, getDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface DocumentActivity {
  id: string;
  documentId: string;
  documentName: string;
  action: 'viewed' | 'downloaded' | 'sent' | 'signed';
  timestamp: string;
  ip?: string;
}

export const trackDocumentDownload = async (
  leadId: string,
  documentId: string,
  documentName: string
): Promise<void> => {
  const now = new Date();
  
  // Update vault_files download count
  try {
    const vaultRef = doc(db, 'vault_files', documentId);
    const vaultSnap = await getDoc(vaultRef);
    
    if (vaultSnap.exists()) {
      const currentCount = vaultSnap.data().downloadCount || 0;
      await updateDoc(vaultRef, {
        downloadCount: currentCount + 1,
        lastDownloadedAt: now.toISOString()
      });
    }
  } catch (error) {
    console.error('Failed to track download:', error);
  }

  // Update lead documents array
  try {
    const leadRef = doc(db, 'leads', leadId);
    const leadSnap = await getDoc(leadRef);
    
    if (leadSnap.exists()) {
      const documents = leadSnap.data().documents || [];
      const updatedDocs = documents.map((d: any) => 
        d.id === documentId 
          ? { ...d, downloadCount: (d.downloadCount || 0) + 1 }
          : d
      );
      await updateDoc(leadRef, { documents: updatedDocs });
    }
  } catch (error) {
    console.error('Failed to update lead docs:', error);
  }

  // Log activity
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      documentActivity: arrayUnion({
        id: `activity-${Date.now()}`,
        documentId,
        documentName,
        action: 'downloaded',
        timestamp: now.toISOString()
      })
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

export const trackDocumentView = async (
  leadId: string,
  documentId: string,
  documentName: string
): Promise<void> => {
  const now = new Date();
  
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      documentActivity: arrayUnion({
        id: `activity-${Date.now()}`,
        documentId,
        documentName,
        action: 'viewed',
        timestamp: now.toISOString()
      })
    });
  } catch (error) {
    console.error('Failed to track view:', error);
  }
};

export const getDocumentAnalytics = async (leadId: string) => {
  try {
    const leadRef = doc(db, 'leads', leadId);
    const leadSnap = await getDoc(leadRef);
    
    if (!leadSnap.exists()) {
      return {
        totalDocuments: 0,
        totalDownloads: 0,
        lastActivity: null,
        activities: []
      };
    }

    const data = leadSnap.data();
    const documents = data.documents || [];
    const activities = data.documentActivity || [];

    const totalDownloads = documents.reduce(
      (sum: number, d: any) => sum + (d.downloadCount || 0), 
      0
    );

    const sortedActivities = activities
      .sort((a: any, b: any) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, 10);

    return {
      totalDocuments: documents.length,
      totalDownloads,
      lastActivity: sortedActivities[0]?.timestamp || null,
      activities: sortedActivities
    };
  } catch (error) {
    console.error('Failed to get analytics:', error);
    return {
      totalDocuments: 0,
      totalDownloads: 0,
      lastActivity: null,
      activities: []
    };
  }
};

export const getTimeAgo = (timestamp: string): string => {
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now.getTime() - then.getTime();
  
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  
  return then.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};