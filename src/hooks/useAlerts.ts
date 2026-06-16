// FILE: src/hooks/useAlerts.ts
import { useMemo, useEffect } from 'react';
import { useLeadsStore } from '../store/leadsStore';
import { useSettingsStore } from '../store/settingsStore';
import { useProjects } from './useProjects';
import { useNotificationsStore } from '../store/notificationsStore';
import { differenceInDays, parseISO, isValid } from 'date-fns';

/** Safely parse an ISO string — returns null if the string is missing or invalid */
const safeParse = (value: string | undefined | null): Date | null => {
  if (!value || typeof value !== 'string') return null;
  const d = parseISO(value);
  return isValid(d) ? d : null;
};

/** Days between now and a date string; returns -1 if the date is missing/invalid */
const daysSince = (value: string | undefined | null, now: Date): number => {
  const d = safeParse(value);
  return d ? differenceInDays(now, d) : -1;
};

export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'INFO';

export interface AppAlert {
  id: string;
  type: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  actionText: string;
  leadId?: string;
  isRead?: boolean;
}

export const useAlerts = () => {
  const { leads } = useLeadsStore();
  const { activeProjects, isFull } = useProjects();
  const { timing, owner } = useSettingsStore();
  const { readAlertIds, dismissedAlertIds } = useNotificationsStore();

  const alerts = useMemo(() => {
    const list: AppAlert[] = [];
    const now = new Date();

    // CRITICAL
    activeProjects.forEach(p => {
      if (!p.deadline) return;
      const daysOverdue = daysSince(p.deadline, now);
      if (daysOverdue > 0) {
        list.push({
          id: `overdue-${p.id}`,
          type: 'DEADLINE',
          severity: 'CRITICAL',
          title: 'OVERDUE PROJECT',
          message: `URGENT: ${p.clinicName} project is ${daysOverdue} days past the deadline (${p.deadline}). Immediate delivery or client communication required.`,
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
        title: 'PRODUCTION CAPACITY FULL',
        message: `You have reached your maximum limit of ${owner.weeklySlotMax} active projects. Do not sign new contracts until a slot is cleared to maintain quality.`,
        actionText: 'Manage Projects',
      });
    }

    leads.forEach(l => {
      if (l.archived) return;

      const daysSinceContact = daysSince(l.lastContact, now);

      // CRITICAL - CLOSING & PAYMENT
      if (l.status === 'Contract Sent' && daysSinceContact >= timing.contractUrgentDays) {
        list.push({
          id: `contract-urgent-${l.id}`,
          type: 'CLOSING',
          severity: 'CRITICAL',
          title: 'URGENT: UNSIGNED CONTRACT',
          message: `${l.clinicName} has held the contract for ${daysSinceContact} days without signing. High risk of lead going cold.`,
          actionText: 'Call Doctor',
          leadId: l.id,
        });
      }

      if (l.status === 'Final Reminder' && daysSinceContact >= timing.finalPaymentEscalateDays) {
        list.push({
          id: `payment-overdue-${l.id}`,
          type: 'PAYMENT',
          severity: 'CRITICAL',
          title: 'PAYMENT ESCALATION REQUIRED',
          message: `Final payment for ${l.clinicName} is now ${daysSinceContact} days overdue. Pause all support and escalate collection.`,
          actionText: 'Escalate',
          leadId: l.id,
        });
      }

      if (l.status === 'Follow-Up 2' && daysSinceContact >= timing.deadAfterFu2Days) {
        list.push({
          id: `mark-dead-${l.id}`,
          type: 'OUTREACH',
          severity: 'CRITICAL',
          title: 'CLEANUP: MARK LEAD DEAD?',
          message: `${l.clinicName} has not responded to 3 consecutive outreach attempts. Recommend marking as "Dead" to clear your pipeline.`,
          actionText: 'Mark Dead',
          leadId: l.id,
        });
      }

      // WARNING - PIPELINE MOMENTUM
      if (l.status === 'New' && daysSinceContact >= 1) {
        const isHighPrioritySource = ['Referral', 'Repeat Client'].includes(l.source);
        list.push({
          id: `new-lead-ignore-${l.id}`,
          type: 'OUTREACH',
          severity: isHighPrioritySource ? 'CRITICAL' : 'WARNING',
          title: isHighPrioritySource ? 'URGENT: HIGH-VALUE LEAD' : 'NEW LEAD UNTOUCHED',
          message: isHighPrioritySource
            ? `A ${l.source} lead (${l.clinicName}) is waiting for initial contact. Referrals/Repeat clients should be contacted within 24 hours.`
            : `Lead ${l.clinicName} was added ${daysSinceContact} days ago but no outreach has been initiated yet.`,
          actionText: 'Start Outreach',
          leadId: l.id,
        });
      }

      if (l.status === 'Outreached' && daysSinceContact >= timing.followup1Days) {
        list.push({
          id: `fu1-needed-${l.id}`,
          type: 'OUTREACH',
          severity: 'WARNING',
          title: 'FOLLOW-UP 1 DUE',
          message: `It has been ${daysSinceContact} days since initial outreach to ${l.clinicName}. Send the first follow-up script now.`,
          actionText: 'Send FU1',
          leadId: l.id,
        });
      }

      if (l.status === 'Follow-Up 1' && daysSinceContact >= timing.followup2Days) {
        list.push({
          id: `fu2-needed-${l.id}`,
          type: 'OUTREACH',
          severity: 'WARNING',
          title: 'FOLLOW-UP 2 DUE',
          message: `Second follow-up for ${l.clinicName} is due. This is the final attempt before moving to the "Dead" evaluation.`,
          actionText: 'Send FU2',
          leadId: l.id,
        });
      }

      if (l.status === 'Meeting Done' && daysSinceContact >= 1) {
        list.push({
          id: `send-proposal-${l.id}`,
          type: 'CONVERSION',
          severity: 'WARNING',
          title: 'PROPOSAL PENDING',
          message: `Meeting with ${l.clinicName} is finished. You need to send the formal proposal while the conversation is fresh.`,
          actionText: 'Send Proposal',
          leadId: l.id,
        });
      }

      if (l.status === 'Proposal Sent' && daysSinceContact >= timing.proposalFollowupDays) {
        list.push({
          id: `proposal-fu-${l.id}`,
          type: 'CONVERSION',
          severity: 'WARNING',
          title: 'PROPOSAL FOLLOW-UP',
          message: `${l.clinicName} received the proposal ${daysSinceContact} days ago. Check in to answer questions and push for a decision.`,
          actionText: 'Follow Up',
          leadId: l.id,
        });
      }

      if (l.status === 'Negotiating' && daysSinceContact >= timing.negotiationMaxDays) {
        list.push({
          id: `negotiation-stale-${l.id}`,
          type: 'CLOSING',
          severity: 'WARNING',
          title: 'NEGOTIATION STALLED',
          message: `Negotiation with ${l.clinicName} has seen no progress for ${daysSinceContact} days. Re-verify scope or offer a closing incentive.`,
          actionText: 'Push Forward',
          leadId: l.id,
        });
      }

      if (l.status === 'Contract Sent' && daysSinceContact >= timing.contractAlertDays && daysSinceContact < timing.contractUrgentDays) {
        list.push({
          id: `contract-reminder-${l.id}`,
          type: 'CLOSING',
          severity: 'WARNING',
          title: 'CONTRACT PENDING',
          message: `Contract sent to ${l.clinicName} ${daysSinceContact} day(s) ago. A gentle reminder might be needed.`,
          actionText: 'Remind',
          leadId: l.id,
        });
      }

      // INFO - MAINTENANCE & UPDATES
      if (l.deadline) {
        const deadlineDate = safeParse(l.deadline);
        const daysLeft = deadlineDate ? differenceInDays(deadlineDate, now) : -1;
        if (deadlineDate && daysLeft <= timing.deadlineWarningDays && daysLeft >= 0) {
          list.push({
            id: `deadline-approaching-${l.id}`,
            type: 'DEADLINE',
            severity: 'INFO',
            title: 'DEADLINE APPROACHING',
            message: `Project for ${l.clinicName} is due in ${daysLeft} days. Ensure final testing is complete.`,
            actionText: 'Check Status',
            leadId: l.id,
          });
        }
      }

      if (['Paid 50%', 'Project In Progress', 'Revision'].includes(l.status) && daysSinceContact >= 5) {
        list.push({
          id: `client-update-${l.id}`,
          type: 'PROJECT',
          severity: 'INFO',
          title: 'CLIENT UPDATE NEEDED',
          message: `It has been ${daysSinceContact} days since the last update for ${l.clinicName}. Send a progress report to maintain trust.`,
          actionText: 'Send Update',
          leadId: l.id,
        });
      }

      if (['Project In Progress', 'Revision'].includes(l.status) && l.paymentStatus === 'Pending') {
        list.push({
          id: `missing-deposit-${l.id}`,
          type: 'PAYMENT',
          severity: 'CRITICAL',
          title: 'MISSING DEPOSIT',
          message: `URGENT: ${l.clinicName} project is in progress but no deposit has been recorded. Pause work until 50% is paid.`,
          actionText: 'Request Payment',
          leadId: l.id,
        });
      }

      if (l.status === 'Waitlisted' && daysSinceContact >= 14) {
        list.push({
          id: `waitlist-stale-${l.id}`,
          type: 'STALE',
          severity: 'INFO',
          title: 'WAITLIST REVIEW',
          message: `${l.clinicName} has been on the waitlist for 2 weeks. Check if a slot has opened or if they need a status update.`,
          actionText: 'Check Slots',
          leadId: l.id,
        });
      }

      if (l.status === 'Full Paid' && daysSinceContact >= 2) {
        list.push({
          id: `close-deal-${l.id}`,
          type: 'PROJECT',
          severity: 'INFO',
          title: 'DELIVERY & CLOSURE',
          message: `${l.clinicName} has paid in full. Ensure all assets are delivered and move to "Deal Closed" to trigger referral request.`,
          actionText: 'Close Deal',
          leadId: l.id,
        });
      }

      if (['Dead', 'Not Interested'].includes(l.status) && daysSinceContact >= timing.archiveDeadDays) {
        list.push({
          id: `archive-dead-${l.id}`,
          type: 'STALE',
          severity: 'INFO',
          title: 'PIPELINE CLEANUP',
          message: `${l.clinicName} has been inactive for ${daysSinceContact} days. Archive this lead to keep your workspace clean.`,
          actionText: 'Archive',
          leadId: l.id,
        });
      }

      if (l.status === 'Deal Closed' && l.paymentStatus !== 'Full Paid') {
        list.push({
          id: `missing-final-payment-${l.id}`,
          type: 'PAYMENT',
          severity: 'CRITICAL',
          title: 'FINAL PAYMENT PENDING',
          message: `${l.clinicName} is marked as "Deal Closed" but the final payment is missing. Follow up immediately.`,
          actionText: 'Request Final',
          leadId: l.id,
        });
      }

      if (l.status === 'Deal Closed' && daysSinceContact >= timing.archiveClosedDays) {
        list.push({
          id: `archive-closed-${l.id}`,
          type: 'STALE',
          severity: 'INFO',
          title: 'ARCHIVE CLOSED DEAL',
          message: `It has been ${daysSinceContact} days since closing ${l.clinicName}. Moving to archive will preserve history without cluttering active views.`,
          actionText: 'Archive',
          leadId: l.id,
        });
      }

      if (['Dead', 'Not Interested'].includes(l.status) && daysSinceContact >= timing.reoutreachDays) {
        list.push({
          id: `reoutreach-${l.id}`,
          type: 'OUTREACH',
          severity: 'INFO',
          title: 'RE-OUTREACH OPPORTUNITY',
          message: `It has been ${daysSinceContact} days since ${l.clinicName} was marked as ${l.status}. Their situation might have changed—try reaching out again.`,
          actionText: 'Re-outreach',
          leadId: l.id,
        });
      }

      if (daysSinceContact >= timing.staleDays && !['Dead', 'Not Interested', 'Deal Closed'].includes(l.status)) {
        if (!list.some(a => a.leadId === l.id)) {
          list.push({
            id: `stale-${l.id}`,
            type: 'STALE',
            severity: 'WARNING',
            title: 'STALE LEAD',
            message: `No activity recorded for ${l.clinicName} in ${daysSinceContact} days. Re-evaluate this lead's priority.`,
            actionText: 'Re-engage',
            leadId: l.id,
          });
        }
      }

      // Feature K: AI Nudge Monitor (Portal Engagement Analytics)
      const lastPortalVisit = daysSince(l.portalLastSeen, now);
      const visitCount = l.portalTotalViews || 0;

      if (visitCount > 5 && l.status === 'Proposal Sent' && l.paymentStatus === 'Pending') {
        list.push({
          id: `high-interest-${l.id}`,
          type: 'AI_NUDGE',
          severity: 'CRITICAL',
          title: '🔥 HIGH-INTEREST DETECTED',
          message: `${l.clinicName} has visited their portal ${visitCount} times but hasn't committed. Send a one-time "Closing Incentive" now.`,
          actionText: 'Send Nudge',
          leadId: l.id,
        });
      }

      if (lastPortalVisit >= 3 && ['Paid 50%', 'Project In Progress'].includes(l.status)) {
        list.push({
          id: `portal-stale-${l.id}`,
          type: 'AI_NUDGE',
          severity: 'WARNING',
          title: 'CLIENT DISENGAGED',
          message: `${l.doctorName ? `Dr. ${l.doctorName}` : l.clinicName} hasn't checked their growth portal in 3 days. Send a project update to re-ignite excitement.`,
          actionText: 'Send Update',
          leadId: l.id,
        });
      }
    });

    return list;
  }, [leads, activeProjects, isFull, timing, owner]);

  useEffect(() => {
    if (alerts.length === 0) return;

    const notifiedAlerts = JSON.parse(localStorage.getItem('notified_alerts') || '[]');
    const newAlerts = alerts.filter(a => !notifiedAlerts.includes(a.id));

    if (newAlerts.length > 0) {
      const currentTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

      const emojiFor = (alert: AppAlert) => {
        const severityEmoji = alert.severity === 'CRITICAL' ? '🚨' : alert.severity === 'WARNING' ? '⚠️' : 'ℹ️';
        const typeEmoji =
          alert.type === 'PAYMENT' ? '💰' :
            alert.type === 'DEADLINE' ? '📅' :
              alert.type === 'AI_NUDGE' ? '🔥' :
                alert.type === 'CLOSING' ? '🤝' :
                  alert.type === 'OUTREACH' ? '📣' : '🛡️';
        return `${severityEmoji} ${typeEmoji}`;
      };

      const lines = newAlerts.map(a => `${emojiFor(a)} *${a.title}*\n${a.message}`);
      const header = `📋 *CRM Alert Digest — ${newAlerts.length} updates*\n⏰ ${currentTime}\n\n`;
      const separator = '\n\n─────\n\n';
      const maxLength = 4000; // Leave buffer below 4096 limit

      let message = header;
      let includedCount = 0;
      for (const line of lines) {
        const next = message + (includedCount > 0 ? separator : '') + line;
        if (next.length > maxLength) break;
        message = next;
        includedCount++;
      }

      if (includedCount < newAlerts.length) {
        message += `\n\n_...and ${newAlerts.length - includedCount} more alerts_`;
      }

      fetch('/api/notify/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      }).catch((error) => {
        console.error('Failed to send telegram notification:', error);
      });

      const updatedNotified = [...notifiedAlerts, ...newAlerts.map(a => a.id)];
      localStorage.setItem('notified_alerts', JSON.stringify(updatedNotified));
    }
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    return alerts
      .filter(alert => !dismissedAlertIds.includes(alert.id))
      .map(alert => ({
        ...alert,
        isRead: readAlertIds.includes(alert.id)
      }));
  }, [alerts, readAlertIds, dismissedAlertIds]);

  const unreadCount = useMemo(() =>
    filteredAlerts.filter(a => !a.isRead).length
    , [filteredAlerts]);

  return { alerts: filteredAlerts, unreadCount };
};
