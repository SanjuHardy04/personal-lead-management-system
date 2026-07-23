export type ColdCallLeadStatus = 'pending' | 'called' | 'retry' | 'dead';

export interface ColdCallLead {
  id: string;
  name: string;
  phone: string;
  city: string;
  status: ColdCallLeadStatus;
  callCount: number;
  totalDuration: number;
  lastCall: string | null;
  notes: string;
  addedAt: string;
  archived?: boolean;
  archivedAt?: string;
}
