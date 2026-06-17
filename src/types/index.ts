// FILE: src/types/index.ts

export type StageGroup = 'OUTREACH' | 'CONVERSION' | 'CLOSING' | 'PROJECT' | 'CLOSED';

export interface Stage {
  id: string;
  label: string;
  group: StageGroup;
  priority: number;
  order: number;
}

export type ProjectType = 'Website' | 'Landing Page' | 'Website + Landing Page';
export type LeadSource = 'Manual Entry' | 'Import' | 'Referral' | 'Repeat Client' | 'Google Maps' | 'JustDial' | 'Instagram' | 'Other';
export type PaymentStatus = 'Pending' | '50% Paid' | 'Full Paid' | 'Refunded';
export type ScopeStatus = 'PENDING' | 'YES' | 'NO';

// ─── Portal Types ───────────────────────────────────────────────────────────

export interface PortalActivityEntry {
  id: string;
  icon: string;
  title: string;
  description: string;
  timestamp: string;
}

export interface PortalMilestone {
  id: string;
  label: string;
  status: 'done' | 'active' | 'pending';
  date?: string;
  awaitingApproval: boolean;
  approvedAt?: string;
  approvedSessionId?: string;
}

export interface PortalDocument {
  id: string;
  name: string;
  url: string;
  type: 'pdf' | 'image' | 'doc';
  uploadedAt: string;
  uploadedAtFormatted?: string;
  downloadCount: number;
  isLocalFile?: boolean;
  mimeType?: string;
  size?: number;
  documentType?: DocumentType;
  status?: DocumentStatus;
  approvedAt?: string;
  showInPortal?: boolean;
  content?: string;
}

export interface PortalVisitLog {
  timestamp: string;
  region: string;
  browser?: string;
  device?: string;
  platform?: string;
  type?: string;
  sessionDuration?: number;
  sectionsViewed: string[];
}

export interface PortalSatisfactionRating {
  phase: string;
  rating: number;
  timestamp: string;
}

export interface Lead {
  id: string;
  clinicName: string;
  doctorName?: string;
  phone: string;
  city: string;
  status: string;
  priority: number;
  dealValue: number;
  revenue: number;
  paymentStatus: PaymentStatus;
  nextAction: string;
  projectType: ProjectType;
  source: LeadSource;
  dateAdded: string;
  lastContact: string;
  contactCount: number;
  notes: string;
  waName: string;
  scopeConfirmed: ScopeStatus;
  invoiceNumber?: string;
  startDate?: string;
  deadline?: string;
  depositAmount?: number;
  slotWeek?: string;
  referredBy?: string;
  referralGivenTo?: string;
  archived: boolean;
  archiveReason?: string;
  archivedAt?: string;
  revisionNotes?: string;
  aiScore?: 'Hot' | 'Medium' | 'Cold';
  aiAnalysis?: {
    score: string;
    reason: string;
    suggestion: string;
  };
  // ─── Portal Fields ──────────────────────────────────────────────────────
  portalToken?: string;
  portalEnabled?: boolean;
  portalMessage?: string;
  showDealValue?: boolean;
  showPendingBalance?: boolean;
  showDeadline?: boolean;
  showActivityFeed?: boolean;
  activityFeed?: PortalActivityEntry[];
  milestones?: PortalMilestone[];
  documents?: PortalDocument[];
  portalVisitLog?: PortalVisitLog[];
  satisfactionRatings?: PortalSatisfactionRating[];
  portalTotalViews?: number;
  portalLastSeen?: string;
  portalPrimaryColor?: string;
  showPortfolio?: boolean;
  portalLocked?: boolean;
  portalExpiry?: string;
  portalVideoUrl?: string;
  portalPersonalNote?: string;
  onboardingCompleted?: boolean;
  referralCount?: number;
  upiId?: string;
}


export interface OwnerConfig {
  name: string;
  niche: string;
  upiId: string;
  currency: string;
  profileImage: string;
  timezone: string;
  standardDealValue: number;
  minDealValue: number;
  depositPercent: number;
  upfrontPercent: number;
  weeklySlotMax: number;
  dailyOutreachTarget: number;
  monthlyClientTarget: number;
  revisionRoundsFree: number;
  projectBufferDays: number;
  googleMeetLink?: string;
  revenueGoal: number;
  revenueGoalDeadline: string;
  monthlyCallTarget: number;
}

export interface CityMarket {
  name: string;
  marketSize: number;
}

export interface TimingRules {
  followup1Days: number;
  followup2Days: number;
  deadAfterFu2Days: number;
  staleDays: number;
  proposalFollowupDays: number;
  contractAlertDays: number;
  contractUrgentDays: number;
  negotiationMaxDays: number;
  deadlineWarningDays: number;
  finalPaymentEscalateDays: number;
  archiveDeadDays: number;
  archiveClosedDays: number;
  reoutreachDays: number;
}

export interface AppSettings {
  owner: OwnerConfig;
  cities: CityMarket[];
  timing: TimingRules;
  notifications: NotificationSettings;
  theme: 'dark' | 'light' | 'system';
  sidebarCollapsed: boolean;
  tableDensity: 'comfortable' | 'compact';
}

export interface NotificationSettings {
  whatsappEnabled: boolean;
  whatsappDailySummary: boolean;
  whatsappCriticalAlerts: boolean;
}

export interface ActivityLog {
  id: string;
  leadId: string;
  timestamp: string;
  type: 'STATUS_CHANGE' | 'NOTE_EDIT' | 'MANUAL' | 'FINANCIAL';
  message: string;
  oldValue?: string;
  newValue?: string;
}

export interface FilterState {
  search: string;
  statuses: string[];
  cities: string[];
  projectTypes: ProjectType[];
  sources: LeadSource[];
  scope: ScopeStatus[];
  priorityRange: [number, number];
}

export interface Meeting {
  id: string;
  leadId?: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  type: 'Online' | 'Offline' | 'Call';
  location?: string;
  link?: string;
  meetLink?: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string;
  reminderSent30?: boolean;
  reminderSent10?: boolean;
}

// ─── Document System Types ────────────────────────────────────────────────────

export type DocumentType = 'proposal' | 'contract' | 'handover' | 'invoice_50' | 'invoice_100' | 'clientguide';

export type DocumentStatus = 'draft' | 'pending_review' | 'approved' | 'sent' | 'deleted';

export interface VaultDocument {
  id: string;
  leadId: string;
  name: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  uploadedAtFormatted: string;
  documentType: DocumentType;
  generatedAt: string;
  generatedAtFormatted: string;
  reviewedAt?: string;
  reviewedAtFormatted?: string;
  approvedAt?: string;
  approvedAtFormatted?: string;
  sentAt?: string;
  sentAtFormatted?: string;
  status: DocumentStatus;
  approvedBy?: 'admin' | 'client';
  downloadCount: number;
  content: string;
}

export interface DocumentGenerationRequest {
  leadId: string;
  clinicName: string;
  doctorName?: string;
  documentType: DocumentType;
  triggerStatus: string;
  targetStatus: string;
}

export interface BossAlertState {
  isOpen: boolean;
  request: DocumentGenerationRequest | null;
  onConfirm: () => void;
  onSkip: () => void;
}
