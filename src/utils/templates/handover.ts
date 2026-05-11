// FILE: src/utils/templates/handover.ts
// Handover Template - Project completion document with deliverables

import { jsPDF } from 'jspdf';
import { Lead } from '../../types';
import { formatCurrency } from '../calculations';
import { useSettingsStore } from '../../store/settingsStore';

export interface HandoverTemplateData {
  clientName: string;
  clientDoctorName: string;
  projectType: string;
  dealValue: number;
  startDate: string;
  deadline: string;
  completedDate: string;
  deliverables: string[];
  accessDetails: string[];
  supportPeriod: string;
  yourName: string;
  yourTitle: string;
  yourContact: string;
  yourEmail: string;
  date: string;
}

export const fillHandoverTemplate = (lead: Lead): HandoverTemplateData => {
  let settings = { name: '', niche: '', googleMeetLink: '' };
  try {
    const owner = useSettingsStore.getState().owner;
    if (owner) {
      settings = { ...settings, ...owner };
    }
  } catch (e) {
    console.warn('Settings not loaded, using defaults for handover');
  }
  const now = new Date();
  
  const formatDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  
  return {
    clientName: lead.clinicName || 'Client',
    clientDoctorName: lead.doctorName || '',
    projectType: lead.projectType || 'Website Development',
    dealValue: lead.dealValue || 0,
    startDate: lead.startDate ? formatDate(new Date(lead.startDate)) : formatDate(now),
    deadline: lead.deadline ? formatDate(new Date(lead.deadline)) : 'N/A',
    completedDate: formatDate(now),
    deliverables: [
      'Custom website design',
      'Responsive layout (mobile, tablet, desktop)',
      'Complete source code and files',
      'Admin/CMS access credentials',
      'Domain transfer/pointing documentation',
      'SEO optimization setup',
      'Basic Google Analytics integration'
    ],
    accessDetails: [
      'Domain Registrar: Login credentials provided separately',
      'Hosting: Access details included in welcome email',
      'CMS: Admin panel access (username/password provided)',
      'Google Analytics: View access shared'
    ],
    supportPeriod: '30 days',
    yourName: settings.name || 'Your Name',
    yourTitle: settings.niche || 'Web Strategist & Digital Partner',
    yourContact: settings.googleMeetLink || 'Contact via email',
    yourEmail: settings.name ? `${settings.name.toLowerCase().replace(/ /g, '.')}@email.com` : 'your@email.com',
    date: formatDate(now)
  };
};

export const generateHandoverText = (data: HandoverTemplateData): string => {
  const clientFirstName = data.clientDoctorName ? data.clientDoctorName.split(' ').pop() : data.clientName;
  
  return `
PROJECT HANDOVER DOCUMENT

Client: ${data.clientDoctorName ? `Dr. ${data.clientDoctorName}` : data.clientName}
Project: ${data.projectType}
Completion Date: ${data.date}

================================================================================

Dear ${clientFirstName},

Congratulations on the successful completion of your ${data.projectType} project! 
It has been a pleasure working with you. Please find all the project details and 
credentials below.

================================================================================

PROJECT SUMMARY

Project Type: ${data.projectType}
Total Value: ${formatCurrency(data.dealValue)}
Start Date: ${data.startDate}
Original Deadline: ${data.deadline}
Completion Date: ${data.completedDate}

================================================================================

DELIVERABLES COMPLETED

${data.deliverables.map((d, i) => `${i + 1}. ${d}`).join('\n')}

================================================================================

ACCESS & CREDENTIALS

${data.accessDetails.map((a, i) => `${i + 1}. ${a}`).join('\n')}

** Important: Please change all passwords immediately after receiving them.

================================================================================

SUPPORT INFORMATION

• Free Support Period: ${data.supportPeriod} from project completion
• Support Includes: Bug fixes and critical issue resolution
• Support Does NOT Include: New features, design changes, or hosting issues

For any support requests, please contact: ${data.yourContact}

================================================================================

IMPORTANT NOTES

1. BACKUPS: We recommend maintaining regular backups of your website files.
2. SECURITY: Keep your login credentials secure and change passwords regularly.
3. UPDATES: Keep your CMS and plugins updated for security purposes.
4. HOSTING: Ensure your hosting renewal is handled on time to avoid downtime.

================================================================================

NEXT STEPS

1. Review all deliverables listed above
2. Verify website functionality on all devices
3. Change all provided passwords immediately
4. Set up your backup system
5. Schedule any training sessions if needed

================================================================================

CONTACT INFORMATION

Prepared by: ${data.yourName}
Title: ${data.yourTitle}
Contact: ${data.yourContact}
Email: ${data.yourEmail}

================================================================================

Thank you for your trust and business!

We wish you tremendous success with your new website. Please don't hesitate 
to reach out if you need any assistance in the future.

================================================================================

This document serves as the official handover confirmation for the completed project.
`;
};

export const generateHandoverPDF = (data: HandoverTemplateData): jsPDF => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210;

  const C = {
    primary: [79, 70, 229] as [number, number, number],
    primaryDark: [55, 48, 163] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
    dark: [15, 23, 42] as [number, number, number],
    mid: [100, 116, 139] as [number, number, number],
    border: [226, 232, 240] as [number, number, number],
    surface: [248, 250, 252] as [number, number, number],
    green: [16, 185, 129] as [number, number, number],
    light: [238, 242, 255] as [number, number, number],
    success: [34, 197, 94] as [number, number, number],
  };

  // Header
  doc.setFillColor(...C.success);
  doc.rect(0, 0, W, 3, 'F');
  doc.setFillColor(...C.green);
  doc.rect(0, 3, W, 45, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...C.white);
  doc.text('PROJECT HANDOVER', W / 2, 20, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Congratulations on project completion!', W / 2, 30, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(data.clientName.toUpperCase(), W / 2, 40, { align: 'center' });

  // Client Info
  let y = 55;
  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 186, 30, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...C.green);
  doc.text('PROJECT DETAILS', 20, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.dark);
  doc.text('Project Type:', 20, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.text(data.projectType, 65, y + 16);

  doc.setFont('helvetica', 'bold');
  doc.text('Total Value:', 110, y + 16);
  doc.setTextColor(...C.green);
  doc.text(formatCurrency(data.dealValue), 150, y + 16);

  doc.setTextColor(...C.dark);
  doc.setFont('helvetica', 'bold');
  doc.text('Completed:', 20, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.text(data.completedDate, 50, y + 24);

  // Deliverables Section
  y = 95;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('DELIVERABLES COMPLETED', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 75, 1, 'F');

  y += 10;
  doc.setFillColor(...C.light);
  doc.roundedRect(12, y, 186, 50, 3, 3, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.dark);

  data.deliverables.forEach((item, i) => {
    const col = i < 4 ? 0 : 1;
    const row = i < 4 ? i : i - 4;
    const x = col === 0 ? 18 : 105;
    const itemY = y + 8 + row * 11;

    doc.setFillColor(...C.green);
    doc.circle(x, itemY - 2, 2, 'F');

    doc.setFont('helvetica', 'normal');
    doc.text(`${i + 1}. ${item}`, x + 6, itemY);
  });

  // Access Details
  y += 60;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('ACCESS & CREDENTIALS', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 70, 1, 'F');

  y += 10;
  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 186, 35, 3, 3, 'F');

  doc.setFillColor(...C.primary);
  doc.roundedRect(12, y, 3.5, 35, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...C.primary);
  doc.text('IMPORTANT', 20, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.dark);

  data.accessDetails.forEach((detail, i) => {
    doc.text(`• ${detail}`, 20, y + 15 + i * 5);
  });

  // Support Section
  y += 45;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('SUPPORT INFORMATION', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 70, 1, 'F');

  y += 10;
  doc.setFillColor(...C.light);
  doc.roundedRect(12, y, 186, 30, 3, 3, 'F');

  doc.setFillColor(...C.green);
  doc.roundedRect(20, y + 8, 50, 14, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...C.white);
  doc.text('FREE SUPPORT', 45, y + 16, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(data.supportPeriod, 105, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.dark);
  doc.text('from project completion', 105, y + 23);

  // Important Notes
  y += 40;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('IMPORTANT NOTES', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 55, 1, 'F');

  y += 10;
  const notes = [
    'BACKUPS: Maintain regular backups of your website',
    'SECURITY: Change all passwords immediately',
    'UPDATES: Keep CMS and plugins updated',
    'HOSTING: Handle renewals on time to avoid downtime'
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);

  notes.forEach((note, i) => {
    doc.setTextColor(...C.dark);
    doc.setFont('helvetica', 'bold');
    doc.text(note.split(':')[0] + ':', 12, y + i * 7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...C.mid);
    doc.text(note.split(':')[1].trim(), 45, y + i * 7);
  });

  // Contact Section
  y += 35;
  doc.setFillColor(...C.primary);
  doc.roundedRect(12, y, 186, 25, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...C.white);
  doc.text('For support, contact:', 20, y + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`${data.yourName} | ${data.yourContact} | ${data.yourEmail}`, 20, y + 18);

  // Footer
  const footerY = 285;
  doc.setFillColor(...C.green);
  doc.rect(0, footerY, W, 13, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.white);
  doc.text(
    'Thank you for your business! Wishing you tremendous success.',
    W / 2, footerY + 8,
    { align: 'center' }
  );

  return doc;
};