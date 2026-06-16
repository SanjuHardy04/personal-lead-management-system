export type CallOutcome = 'connected' | 'voicemail' | 'no_answer' | 'follow_up' | 'not_interested';

export interface ColdCall {
  id: string;
  leadId?: string;
  contactName: string;
  contactPhone: string;
  outcome: CallOutcome;
  duration?: number;
  notes?: string;
  timestamp: string;
}

export interface ColdCallTargets {
  daily: number;
  weekly: number;
  monthly: number;
}
