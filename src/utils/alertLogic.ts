import { differenceInDays, parseISO } from 'date-fns';
import { Lead } from '../types';
import { TIMING } from '../constants/constants';

export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'INFO';

export interface AppAlert {
  id: string;
  type: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  actionText: string;
  leadId?: string;
}

export const getActiveAlerts = (leads: Lead[], activeProjects: Lead[], isFull: boolean) => {
  const list: AppAlert[] = [];
  const now = new Date();

  // CRITICAL
  activeProjects.forEach(p => {
    if (p.deadline && differenceInDays(parseISO(p.deadline), now) < 0) {
      list.push({
        id: `overdue-${p.id}`,
        type: 'DEADLINE',
        severity: 'CRITICAL',
        title: 'Overdue Project',
        message: `${p.clinicName} project is past deadline!`,
        actionText: 'Contact Client',
        leadId: p.id,
      });
    }
  });

  if (isFull) {
    list.push({
      id: 'slots-full',
      type: 'CAPACITY',
      severity: 'CRITICAL',
      title: 'Slots Full',
      message: 'All 4 project slots are occupied. Do not accept new work.',
      actionText: 'View Projects',
    });
  }

  leads.forEach(l => {
    if (l.archived) return;

    const daysSinceContact = differenceInDays(now, parseISO(l.lastContact));

    // CRITICAL
    if (l.status === 'Contract Sent' && daysSinceContact >= TIMING.contractUrgentDays) {
      list.push({
        id: `contract-urgent-${l.id}`,
        type: 'CLOSING',
        severity: 'CRITICAL',
        title: 'Urgent Contract',
        message: `${l.clinicName} has not signed contract for ${daysSinceContact} days.`,
        actionText: 'Follow Up',
        leadId: l.id,
      });
    }

    if (l.status === 'Final Reminder' && daysSinceContact >= TIMING.finalPaymentEscalateDays) {
      list.push({
        id: `payment-overdue-${l.id}`,
        type: 'PAYMENT',
        severity: 'CRITICAL',
        title: 'Payment Overdue',
        message: `Final payment for ${l.clinicName} is delayed by ${daysSinceContact} days.`,
        actionText: 'Escalate',
        leadId: l.id,
      });
    }

    if (l.status === 'Follow-Up 2' && daysSinceContact >= TIMING.deadAfterFu2Days) {
      list.push({
        id: `mark-dead-${l.id}`,
        type: 'OUTREACH',
        severity: 'CRITICAL',
        title: 'Mark Lead Dead?',
        message: `${l.clinicName} unresponsive after final follow-up.`,
        actionText: 'Review',
        leadId: l.id,
      });
    }

    // WARNING
    if (l.status === 'Outreached' && daysSinceContact >= TIMING.followup1Days) {
      list.push({
        id: `fu1-needed-${l.id}`,
        type: 'OUTREACH',
        severity: 'WARNING',
        title: 'Follow-up 1 Needed',
        message: `${l.clinicName} outreach was ${daysSinceContact} days ago.`,
        actionText: 'Follow Up',
        leadId: l.id,
      });
    }

    if (l.status === 'Follow-Up 1' && daysSinceContact >= TIMING.followup2Days) {
      list.push({
        id: `fu2-needed-${l.id}`,
        type: 'OUTREACH',
        severity: 'WARNING',
        title: 'Follow-up 2 Needed',
        message: `${l.clinicName} first follow-up was ${daysSinceContact} days ago.`,
        actionText: 'Follow Up',
        leadId: l.id,
      });
    }

    if (l.status === 'Proposal Sent' && daysSinceContact >= TIMING.proposalFollowupDays) {
      list.push({
        id: `proposal-fu-${l.id}`,
        type: 'CONVERSION',
        severity: 'WARNING',
        title: 'Proposal Follow-up',
        message: `Check in with ${l.clinicName} regarding the proposal.`,
        actionText: 'Follow Up',
        leadId: l.id,
      });
    }

    if (l.status === 'Negotiating' && daysSinceContact >= TIMING.negotiationMaxDays) {
      list.push({
        id: `negotiation-stale-${l.id}`,
        type: 'CLOSING',
        severity: 'WARNING',
        title: 'Negotiation Stale',
        message: `Negotiation with ${l.clinicName} has stalled for ${daysSinceContact} days.`,
        actionText: 'Push Forward',
        leadId: l.id,
      });
    }

    if (daysSinceContact >= TIMING.staleDays && !['Dead', 'Not Interested', 'Deal Closed'].includes(l.status)) {
      if (!list.some(a => a.leadId === l.id)) {
        list.push({
          id: `stale-${l.id}`,
          type: 'STALE',
          severity: 'WARNING',
          title: 'Stale Lead',
          message: `No contact with ${l.clinicName} for ${daysSinceContact} days.`,
          actionText: 'Re-engage',
          leadId: l.id,
        });
      }
    }
  });

  return list;
};
