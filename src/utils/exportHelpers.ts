// FILE: src/utils/exportHelpers.ts
import { Lead } from '../types';

export const convertToCSV = (leads: Lead[]): string => {
  if (leads.length === 0) return '';

  const headers = Object.keys(leads[0]).join(',');
  const rows = leads.map(lead => {
    return Object.values(lead)
      .map(value => {
        const str = String(value ?? '');
        return str.includes(',') ? `"${str}"` : str;
      })
      .join(',');
  });

  return [headers, ...rows].join('\n');
};

export const downloadCSV = (csvContent: string, filename: string) => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
