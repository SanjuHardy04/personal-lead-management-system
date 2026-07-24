export type CallOutcome = 'connected' | 'no_answer' | 'follow_up' | 'not_interested';

export type RejectionType = 'no_need' | 'no_budget' | 'email_brushoff' | 'gatekeeper_block' | 'custom';

export interface RejectionData {
  reasonType: RejectionType;
  customReason?: string;
  lessonTip: string;
  note?: string;
}

export interface ColdCall {
  id: string;
  leadId?: string;
  contactName: string;
  contactPhone: string;
  outcome: CallOutcome;
  duration?: number;
  notes?: string;
  rejectionData?: RejectionData;
  timestamp: string;
}

export interface ColdCallTargets {
  daily: number;
  weekly: number;
  monthly: number;
}

export const REJECTION_LABELS: Record<RejectionType, string> = {
  no_need: "We don't need a website",
  no_budget: 'No budget',
  email_brushoff: 'Send me an email',
  gatekeeper_block: "Don't call again",
  custom: 'Custom',
};

export const REJECTION_LESSONS: Record<RejectionType, string> = {
  no_need: 'Focus on money lost, not the website. Trigger a specific business pain.',
  no_budget: 'Pitch ROI: 1 patient pays for the website. Frame as investment, not expense.',
  email_brushoff: 'Build curiosity faster. Offer WhatsApp video audit instead of email.',
  gatekeeper_block: "Don't sound like a telemarketer. Use patient-angle approach.",
  custom: 'Review your custom reason and craft a targeted response.',
};

export const REJECTION_SCRIPTS: Record<RejectionType, string> = {
  no_need: 'Say: "Most dentists think their site is fine until they realize it\'s sending high-value implant patients straight to the competitor down the street."',
  no_budget: 'Say: "If this new layout brings you just one single root canal or implant patient next month, the website completely pays for itself. Everything after that is pure profit."',
  email_brushoff: 'Say: "I can absolutely do that. But honestly, your inbox is probably flooded. If I send a quick 60-second video audit to your clinic\'s WhatsApp instead, would you prefer to view it there?"',
  gatekeeper_block: 'Change your tone. Sound like a local partner or a patient inquiring about high-ticket services before introducing your business.',
  custom: 'Analyze what triggered this rejection. Write a counter-script that addresses the specific objection.',
};
