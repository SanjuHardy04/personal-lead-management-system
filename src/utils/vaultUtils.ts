// FILE: src/utils/vaultUtils.ts
// Shared utilities for the Secure Vault feature.
// Files are stored as base64 in Firestore `vault_files` collection
// so no Firebase Storage / credit card is needed.

import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

/** Max allowed upload size (bytes). Firestore doc limit is 1 MiB; base64 adds ~33% overhead. */
export const VAULT_MAX_BYTES = 700 * 1024; // 700 KB safe for base64-in-Firestore storage

/** Human-readable file size */
export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** Derive PortalDocument type from a File's MIME */
export const mimeToDocType = (mimeType: string): 'pdf' | 'image' | 'doc' => {
  if (mimeType === 'application/pdf')  return 'pdf';
  if (mimeType.startsWith('image/'))   return 'image';
  return 'doc';
};

/** Convert a File to a raw base64 string (no data-URL prefix) */
export const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

/**
 * Fetch a vault file from Firestore `vault_files/{docId}`,
 * decode base64, and trigger a browser download.
 */
export const downloadVaultFile = async (
  docId: string,
  fileName: string,
  mimeType?: string,
): Promise<void> => {
  const snap = await getDoc(doc(db, 'vault_files', docId));
  if (!snap.exists()) throw new Error('File not found in vault.');

  const { data, mimeType: storedMime } = snap.data() as {
    data: string;
    mimeType: string;
  };

  const mime = mimeType || storedMime || 'application/octet-stream';

  // base64 → Uint8Array → Blob
  const binary = atob(data);
  const bytes  = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes], { type: mime });

  // Trigger download without navigating away
  const url = URL.createObjectURL(blob);
  const a   = Object.assign(document.createElement('a'), { href: url, download: fileName });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
