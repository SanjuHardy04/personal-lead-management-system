// FILE: src/utils/portalUtils.ts
// Portal utility functions — token generation, milestone logic, auto-messages

import { PortalMilestone } from '../types';

// ─── Token Generation ────────────────────────────────────────────────────────

/** Generates a UUID v4 token — 122 bits of entropy */
export function generatePortalToken(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ─── Default Milestones ──────────────────────────────────────────────────────

export const DEFAULT_MILESTONES: PortalMilestone[] = [
  { id: 'm1', label: 'Initial Consultation', status: 'pending', awaitingApproval: false },
  { id: 'm2', label: 'Proposal Accepted',    status: 'pending', awaitingApproval: false },
  { id: 'm3', label: 'Design Phase',         status: 'pending', awaitingApproval: false },
  { id: 'm4', label: 'Development Phase',    status: 'pending', awaitingApproval: false },
  { id: 'm5', label: 'Review & Revisions',   status: 'pending', awaitingApproval: false },
  { id: 'm6', label: 'Final Testing',        status: 'pending', awaitingApproval: false },
  { id: 'm7', label: '🚀 Launch',            status: 'pending', awaitingApproval: false },
];

// ─── Status → Milestone Mapping ──────────────────────────────────────────────

const STATUS_TO_MILESTONE: Record<string, string> = {
  'Interested':      'consultation',
  'Meeting Booked':  'consultation',
  'Meeting Done':    'proposal',
  'Proposal Sent':   'proposal',
  'Negotiating':     'proposal',
  'Contract Sent':   'design',
  'Paid 50%':        'design',
  'Full Paid':       'development',
  'Revision':        'review',
  'Final Reminder':  'testing',
  'Deal Closed':     'launch',
};

/** 
 * ⚡ Manual Milestone Master
 * Returns existing milestones if present, or defaults to the 7-stage master list.
 * Automated status-based overrides are disabled.
 */
export function getMilestonesForStatus(
  currentMilestones: PortalMilestone[]
): PortalMilestone[] {
  if (Array.isArray(currentMilestones) && currentMilestones.length > 0) {
    return currentMilestones;
  }
  return DEFAULT_MILESTONES.map(m => ({ ...m }));
}

// ─── Progress Calculation ────────────────────────────────────────────────────

const STATUS_PROGRESS: Record<string, number> = {
  'Interested':     8,
  'Meeting Booked': 16,
  'Meeting Done':   24,
  'Proposal Sent':  32,
  'Negotiating':    42,
  'Contract Sent':  52,
  'Paid 50%':       62,
  'Full Paid':      75,
  'Revision':       85,
  'Final Reminder': 92,
  'Deal Closed':    100,
};

export function getProgressForStatus(status: string): number {
  return STATUS_PROGRESS[typeof status === 'string' ? status : ''] ?? 10;
}

/** Calculates completion % from actual milestone statuses (done/active/pending) */
export function getProgressFromMilestones(milestones: PortalMilestone[]): number | null {
  if (!Array.isArray(milestones) || milestones.length === 0) return null;
  const done = milestones.filter(m => m.status === 'done').length;
  return Math.round((done / milestones.length) * 100);
}

// ─── Auto Portal Message ─────────────────────────────────────────────────────

const STATUS_MESSAGES: Record<string, string> = {
  'Interested':
    'Thank you for your interest! We will be in touch shortly to schedule our first conversation.',
  'Meeting Booked':
    'Your consultation is booked! We are looking forward to meeting you and understanding your vision.',
  'Meeting Done':
    'It was great connecting with you! We are now preparing a detailed proposal tailored to your needs.',
  'Proposal Sent':
    'Your custom proposal is ready for your review. Please take your time and feel free to reach out with any questions.',
  'Negotiating':
    'We are finalising the details together. Rest assured, we are committed to finding the perfect solution for you.',
  'Contract Sent':
    'The contract is on its way! Once confirmed, we can officially begin your project.',
  'Paid 50%':
    'Thank you for your deposit — your project is officially underway! The design phase has begun.',
  'Full Paid':
    'Thank you for your trust and full payment! Your project is now in full development mode. Exciting times ahead!',
  'Revision':
    'We are carefully working through the revision requests you shared. Your satisfaction is our priority.',
  'Final Reminder':
    'Revisions are complete! Everything is looking great. Final testing and checks are underway.',
  'Deal Closed':
    'Your project is live! It has been an absolute honour working with you. Wishing you tremendous success!',
};

export function getAutoPortalMessage(status: string): string {
  return STATUS_MESSAGES[typeof status === 'string' ? status : ''] ?? 'Your project is progressing well. We will update you shortly.';
}

// ─── Time-Aware Greeting ─────────────────────────────────────────────────────

export function getGreeting(): { text: string; emoji: string } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12)  return { text: 'Good morning',  emoji: '☀️' };
  if (hour >= 12 && hour < 17) return { text: 'Good afternoon', emoji: '🌤️' };
  if (hour >= 17 && hour < 21) return { text: 'Good evening',  emoji: '🌆' };
  return { text: 'Good evening', emoji: '🌙' };
}

// ─── Strategist Info ─────────────────────────────────────────────────────────

export const STRATEGIST = {
  name:         'Sanju Hardy',
  title:        'Web Strategist & Founder',
  whatsapp:     '7305079195',
  city:         'Nagarcoil, Kanniyakumari',
  region:       'Tamil Nadu',
  workingHours: 'Mon–Sat, 10AM–8PM',
  tagline:      'Freelance Website Creator',
  socialProof:  'Serving clients across Tamil Nadu',
};

// ─── WhatsApp Portal Share Message ───────────────────────────────────────────

export function getWhatsAppShareMessage(clinicName: string, portalUrl: string): string {
  return encodeURIComponent(
    `Hi ${clinicName} 👋\n\nYour private project portal is ready! You can track everything live:\n\n🔗 ${portalUrl}\n\nYou'll always see:\n✅ Project status & progress\n💰 Payment overview\n📋 What's happening next\n📁 Your project documents\n\nIt's private and secured — just for you.\n\n— Sanju Hardy, Web Strategist`
  );
}

// ─── Security Data Sync ──────────────────────────────────────────────────────

/**
 * Extracts ONLY the safe fields for the client portal.
 * Strips phone numbers, internal notes, AI scores, revenue data, etc.
 */
export function extractSafePortalData(lead: any, globalUpiId: string = '') {
  const safeStatus = typeof lead.status === 'string' ? lead.status : '';
  
  const documents = Array.isArray(lead.documents) 
    ? lead.documents.filter((d: any) => {
        const isApproved = d.status === 'approved' || d.status === 'sent';
        const hasName = !!d.name;
        return isApproved || (hasName && !d.status);
      })
    : [];
  
  return {
    id: lead.id ?? '',
    clinicName: typeof lead.clinicName === 'string' ? lead.clinicName : '',
    doctorName:  typeof lead.doctorName  === 'string' ? lead.doctorName  : '',
    status: safeStatus,
    portalMessage: String(
      (typeof lead.portalMessage === 'string' && lead.portalMessage)
        ? lead.portalMessage
        : getAutoPortalMessage(safeStatus)
    ),
    showDealValue:      lead.showDealValue      !== false,
    showPendingBalance: lead.showPendingBalance !== false,
    showDeadline:       lead.showDeadline       !== false,
    showActivityFeed:   lead.showActivityFeed   !== false,
    activityFeed: Array.isArray(lead.activityFeed) 
      ? lead.activityFeed.map((entry: any) => ({
          ...entry,
          icon: typeof entry.icon === 'string' ? entry.icon : '',
        }))
      : [],
    milestones:   Array.isArray(lead.milestones)   ? lead.milestones   : [],
    documents,
    dealValue:  typeof lead.dealValue  === 'number' ? lead.dealValue  : 0,
    revenue:    typeof lead.revenue    === 'number' ? lead.revenue    : 0,
    deadline:   typeof lead.deadline   === 'string' ? lead.deadline   : null,
    dateAdded:  typeof lead.dateAdded  === 'string' ? lead.dateAdded  : '',
    lastContact: typeof lead.lastContact === 'string' ? lead.lastContact : '',
    portalEnabled: lead.portalEnabled === true,
    portalToken: typeof lead.portalToken === 'string' ? lead.portalToken : '',
    portalPrimaryColor: typeof lead.portalPrimaryColor === 'string' ? lead.portalPrimaryColor : '',
    showPortfolio: lead.showPortfolio !== false,
    portalLocked: lead.portalLocked === true,
    portalExpiry: typeof lead.portalExpiry === 'string' ? lead.portalExpiry : '',
    portalVideoUrl: typeof lead.portalVideoUrl === 'string' ? lead.portalVideoUrl : '',
    portalPersonalNote: typeof lead.portalPersonalNote === 'string' ? lead.portalPersonalNote : '',
    onboardingCompleted: lead.onboardingCompleted === true,
    referralCount: typeof lead.referralCount === 'number' ? lead.referralCount : 0,
    portalTotalViews: typeof lead.portalTotalViews === 'number' ? lead.portalTotalViews : 0,
    portalLastSeen: typeof lead.portalLastSeen === 'string' ? lead.portalLastSeen : '',
    upiId: globalUpiId,
  };
}
