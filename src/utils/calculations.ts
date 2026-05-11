// FILE: src/utils/calculations.ts
import { Lead } from '../types';
import { STAGES } from '../constants/constants';
import { differenceInDays, parseISO, isValid } from 'date-fns';

export const calculatePriorityScore = (lead: Lead, staleDays: number = 7): number => {
  const stage = STAGES.find(s => s.id === lead.status);
  if (!stage) return 0;

  let score = stage.priority;

  // Stale boost — uses live staleDays from settings
  const parsedContact = lead.lastContact && typeof lead.lastContact === 'string' ? parseISO(lead.lastContact) : null;
  const daysSinceContact = parsedContact && isValid(parsedContact) ? differenceInDays(new Date(), parsedContact) : 0;
  if (daysSinceContact >= staleDays) {
    score += 15;
  }

  // Deadline boost
  if (lead.deadline && typeof lead.deadline === 'string') {
    const parsedDeadline = parseISO(lead.deadline);
    const daysToDeadline = isValid(parsedDeadline) ? differenceInDays(parsedDeadline, new Date()) : -999;
    if (daysToDeadline <= 3 && daysToDeadline >= 0) {
      score += 20;
    } else if (daysToDeadline < 0) {
      score += 30;
    }
  }

  // Hot lead boosts
  if (lead.status === 'Contract Sent' && daysSinceContact >= 2) {
    score += 10;
  }

  if (lead.status === 'Final Reminder') {
    score += 25;
  }

  return Math.min(100, Math.max(0, score));
};

export const formatCurrency = (value: number): string => {
  // 🛡️ Resilience: Safe handling for NaN, null, or undefined
  const safeValue = isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeValue);
};

export const calculateRevenue = (dealValue: number, status: string): number => {
  if (status === 'Full Paid' || status === 'Deal Closed') return dealValue;
  if (status === 'Paid 50%' || status === 'Project In Progress' || status === 'Revision' || status === 'Final Reminder') return dealValue * 0.5;
  return 0;
};

export const getWAName = (clinic: string, doctor?: string): string => {
  const cleanClinic = clinic.replace(/[^\w\s]/gi, '').trim();
  if (!doctor) return cleanClinic;
  const cleanDoctor = doctor.replace(/[^\w\s]/gi, '').trim();
  return `${cleanClinic} - Dr. ${cleanDoctor}`;
};
