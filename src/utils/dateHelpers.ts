// FILE: src/utils/dateHelpers.ts
import { format, parseISO, differenceInDays, differenceInCalendarDays, isToday, isYesterday, isValid } from 'date-fns';

export const formatDate = (dateStr: string | undefined): string => {
  if (!dateStr) return '—';
  const date = parseISO(dateStr);
  if (!isValid(date)) return '—';
  return format(date, 'dd MMM yyyy');
};

export const formatDateTime = (dateStr: string | undefined): string => {
  if (!dateStr) return '—';
  const date = parseISO(dateStr);
  if (!isValid(date)) return '—';
  return format(date, 'dd MMM yyyy, hh:mm a');
};

export const formatRelativeDate = (dateStr: string | undefined): string => {
  if (!dateStr) return 'Never';
  const date = parseISO(dateStr);
  if (!isValid(date)) return 'Never';
  
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  
  const days = differenceInDays(new Date(), date);
  return `${days}d ago`;
};

export const getDaysLeft = (dateStr: string | undefined): number | null => {
  if (!dateStr) return null;
  const date = parseISO(dateStr);
  if (!isValid(date)) return null;
  // Use differenceInCalendarDays to avoid the "0 days" flooring bug for tomorrow
  return differenceInCalendarDays(date, new Date());
};

export const isStale = (dateStr: string | undefined, threshold: number): boolean => {
  if (!dateStr) return true;
  const date = parseISO(dateStr);
  if (!isValid(date)) return true;
  return differenceInDays(new Date(), date) >= threshold;
};
