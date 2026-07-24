// FILE: src/constants/constants.ts
import { Stage, StageGroup } from '../types';

export const OWNER_CONFIG = {
  name: "",
  niche: "",
  upiId: "",
  currency: "₹",
  profileImage: "/images/profile.png",
  timezone: "Asia/Kolkata",
  standardDealValue: 15000,
  minDealValue: 10000,
  depositPercent: 0.25,
  upfrontPercent: 0.50,
  weeklySlotMax: 4,
  dailyOutreachTarget: 12,
  monthlyClientTarget: 12,
  revisionRoundsFree: 2,
  projectBufferDays: 3,
  googleMeetLink: "",
  revenueGoal: 300000,
  revenueGoalDeadline: "",
  monthlyCallTarget: 1800,
};

export const STAGES: Stage[] = [
  { id: "New", label: "New", group: "OUTREACH", priority: 20, order: 1 },
  { id: "Outreached", label: "Outreached", group: "OUTREACH", priority: 30, order: 2 },
  { id: "Follow-Up 1", label: "Follow-Up 1", group: "OUTREACH", priority: 50, order: 3 },
  { id: "Follow-Up 2", label: "Follow-Up 2", group: "OUTREACH", priority: 65, order: 4 },
  { id: "Interested", label: "Interested", group: "CONVERSION", priority: 65, order: 5 },
  { id: "Meeting Booked", label: "Meeting Booked", group: "CONVERSION", priority: 80, order: 6 },
  { id: "Meeting Done", label: "Meeting Done", group: "CONVERSION", priority: 85, order: 7 },
  { id: "Proposal Sent", label: "Proposal Sent", group: "CONVERSION", priority: 85, order: 8 },
  { id: "Negotiating", label: "Negotiating", group: "CLOSING", priority: 88, order: 9 },
  { id: "Contract Sent", label: "Contract Sent", group: "CLOSING", priority: 90, order: 10 },
  { id: "Paid 50%", label: "Paid 50%", group: "PROJECT", priority: 80, order: 11 },
  { id: "Project In Progress", label: "Project In Progress", group: "PROJECT", priority: 75, order: 12 },
  { id: "Revision", label: "Revision", group: "PROJECT", priority: 90, order: 13 },
  { id: "Final Reminder", label: "Final Reminder", group: "PROJECT", priority: 95, order: 14 },
  { id: "Full Paid", label: "Full Paid", group: "PROJECT", priority: 85, order: 15 },
  { id: "Deal Closed", label: "Deal Closed", group: "CLOSED", priority: 10, order: 16 },
  { id: "Waitlisted", label: "Waitlisted", group: "CLOSED", priority: 70, order: 17 },
  { id: "Not Interested", label: "Not Interested", group: "CLOSED", priority: 5, order: 18 },
  { id: "Dead", label: "Dead", group: "CLOSED", priority: 0, order: 19 },
];

export const STAGE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  "New": { bg: "#FFFFFF", text: "#000000", border: "#E5E7EB" },
  "Outreached": { bg: "#E3F2FD", text: "#1565C0", border: "#90CAF9" },
  "Follow-Up 1": { bg: "#FFF9C4", text: "#F57F17", border: "#FFF176" },
  "Follow-Up 2": { bg: "#FFF176", text: "#E65100", border: "#FFD600" },
  "Interested": { bg: "#C8E6C9", text: "#1B5E20", border: "#81C784" },
  "Meeting Booked": { bg: "#4CAF50", text: "#FFFFFF", border: "#388E3C" },
  "Meeting Done": { bg: "#2E7D32", text: "#FFFFFF", border: "#1B5E20" },
  "Proposal Sent": { bg: "#FF9800", text: "#FFFFFF", border: "#F57C00" },
  "Negotiating": { bg: "#F57F17", text: "#FFFFFF", border: "#E65100" },
  "Contract Sent": { bg: "#E65100", text: "#FFFFFF", border: "#BF360C" },
  "Paid 50%": { bg: "#A5D6A7", text: "#1B5E20", border: "#66BB6A" },
  "Project In Progress": { bg: "#90CAF9", text: "#0D47A1", border: "#42A5F5" },
  "Revision": { bg: "#CE93D8", text: "#4A148C", border: "#AB47BC" },
  "Final Reminder": { bg: "#FF7043", text: "#FFFFFF", border: "#E64A19" },
  "Full Paid": { bg: "#69F0AE", text: "#1B5E20", border: "#00E676" },
  "Deal Closed": { bg: "#1B5E20", text: "#FFFFFF", border: "#388E3C" },
  "Waitlisted": { bg: "#80DEEA", text: "#006064", border: "#26C6DA" },
  "Not Interested": { bg: "#EEEEEE", text: "#757575", border: "#BDBDBD" },
  "Dead": { bg: "#F5F5F5", text: "#BDBDBD", border: "#E0E0E0" },
};

export const TIMING = {
  followup1Days: 2,
  followup2Days: 3,
  deadAfterFu2Days: 3,
  staleDays: 7,
  proposalFollowupDays: 2,
  contractAlertDays: 1,
  contractUrgentDays: 3,
  negotiationMaxDays: 3,
  deadlineWarningDays: 3,
  finalPaymentEscalateDays: 7,
  archiveDeadDays: 30,
  archiveClosedDays: 90,
  reoutreachDays: 90,
};

export const CITIES = [
  "Chennai", "Coimbatore", "Madurai",
  "Tiruchirappalli", "Salem", "Vellore",
  "Tirunelveli", "Kanyakumari", "Other"
];

export const MARKET_SIZE: Record<string, number> = {
  Chennai: 400, Coimbatore: 150, Madurai: 100,
  Tiruchirappalli: 80, Salem: 70, Vellore: 60,
  Tirunelveli: 50, Kanyakumari: 60, Other: 100,
};

export const PROJECT_TYPES = [
  "Website",
  "Landing Page",
  "Website + Landing Page"
];

export const LEAD_SOURCES = [
  "Manual Entry", "Import", "Referral",
  "Repeat Client", "Google Maps",
  "JustDial", "Instagram", "Other"
];

export const PAYMENT_STATUSES = [
  "Pending", "50% Paid", "Full Paid", "Refunded"
];

export const PAYMENT_SYNC: Record<string, { paymentStatus: string; revenuePercent: number }> = {
  "Paid 50%": { paymentStatus: "50% Paid", revenuePercent: 0.50 },
  "Final Reminder": { paymentStatus: "50% Paid", revenuePercent: 0.50 },
  "Full Paid": { paymentStatus: "Full Paid", revenuePercent: 1.00 },
  "Deal Closed": { paymentStatus: "Full Paid", revenuePercent: 1.00 },
};

export const ACTIVE_STATUSES = [
  "Outreached", "Follow-Up 1", "Follow-Up 2", "Interested",
  "Meeting Booked", "Meeting Done", "Proposal Sent", "Negotiating",
  "Contract Sent", "Paid 50%", "Project In Progress", "Revision",
  "Final Reminder", "Full Paid",
];

export const PROJECT_STATUSES = [
  "Paid 50%", "Project In Progress", "Revision", "Final Reminder"
];

export const PIPELINE_STATUSES = [
  "Interested", "Meeting Booked", "Meeting Done",
  "Proposal Sent", "Negotiating", "Contract Sent"
];

export const CLOSED_STATUSES = ["Deal Closed", "Not Interested", "Dead"];

export const SLOT_WEEKS = ["Week 1", "Week 2", "Week 3", "Week 4", "Waitlisted"];

export const SCOPE_OPTIONS = ["PENDING", "YES", "NO"];

export const SATURATION_ALERT_THRESHOLD = 0.70;

export const REFERRAL_VS_COLD_RATIO = 30;

export const NAV_LINKS = [
  { label: "Dashboard", path: "/", icon: "LayoutDashboard" },
  { label: "Calendar", path: "/calendar", icon: "Calendar" },
  { label: "Leads", path: "/leads", icon: "Users" },
  { label: "Portals", path: "/portals", icon: "Zap" },
  { label: "Kanban", path: "/kanban", icon: "Columns" },
  { label: "Projects", path: "/projects", icon: "FolderOpen" },
  { label: "Revenue", path: "/revenue", icon: "IndianRupee" },
  { label: "Analytics", path: "/analytics", icon: "BarChart2" },
  { label: "Cold Calls", path: "/cold-calls", icon: "Phone" },
  { label: "Cold Leads", path: "/cold-call-leads", icon: "Users" },
  { label: "Call Log", path: "/call-log", icon: "PhoneCall" },
  { label: "Rejection Intel", path: "/cold-call-rejections", icon: "ThumbsDown" },
  { label: "Cities", path: "/cities", icon: "MapPin" },
  { label: "Referrals", path: "/referrals", icon: "Share2" },
  { label: "Waitlist", path: "/waitlist", icon: "Clock" },
  { label: "Archive", path: "/archive", icon: "Archive" },
  { label: "Alerts", path: "/alerts", icon: "Bell" },
  { label: "Settings", path: "/settings", icon: "Settings" },
];

export const NEXT_ACTIONS: Record<string, string> = {
  "New": "Initiate first outreach",
  "Outreached": "Wait for reply (2 days)",
  "Follow-Up 1": "Send second follow-up",
  "Follow-Up 2": "Final follow-up or mark dead",
  "Interested": "Book a meeting",
  "Meeting Booked": "Prepare for meeting",
  "Meeting Done": "Send proposal",
  "Proposal Sent": "Follow up on proposal",
  "Negotiating": "Finalize terms and contract",
  "Contract Sent": "Follow up on contract signature",
  "Paid 50%": "Start project work",
  "Project In Progress": "Complete design and development",
  "Revision": "Apply requested changes",
  "Final Reminder": "Request final payment",
  "Full Paid": "Deliver final assets",
  "Deal Closed": "Ask for referral",
  "Waitlisted": "Collect deposit",
  "Not Interested": "Archive after 30 days",
  "Dead": "Archive after 30 days",
};
