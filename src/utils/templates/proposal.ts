// FILE: src/utils/templates/proposal.ts
// Proposal Template - Static template with variable replacement

import { jsPDF } from 'jspdf';
import { Lead } from '../../types';
import { formatCurrency } from '../calculations';
import { useSettingsStore } from '../../store/settingsStore';

export interface ProposalTemplateData {
  clinicName: string;
  doctorName: string;
  projectType: string;
  dealValue: number;
  scope: string;
  deadline: string;
  yourName: string;
  yourTitle: string;
  yourContact: string;
  yourEmail: string;
  date: string;
}

export const fillProposalTemplate = (lead: Lead): ProposalTemplateData => {
  const settings = useSettingsStore.getState().owner;
  const now = new Date();
  
  return {
    clinicName: lead.clinicName || '',
    doctorName: lead.doctorName ? `Dr. ${lead.doctorName}` : '',
    projectType: lead.projectType || 'Website Development',
    dealValue: lead.dealValue || 0,
    scope: lead.notes || 'Complete website design and development as per client requirements.',
    deadline: lead.deadline ? new Date(lead.deadline).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }) : 'Within 2-3 weeks from project start',
    yourName: settings.name || 'Your Name',
    yourTitle: settings.niche || 'Web Strategist & Digital Partner',
    yourContact: settings.googleMeetLink || 'Contact via email',
    yourEmail: settings.name ? `${settings.name.toLowerCase().replace(/ /g, '.')}@email.com` : 'your@email.com',
    date: now.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  };
};

export const generateProposalText = (data: ProposalTemplateData): string => {
  const depositAmount = Math.round(data.dealValue * 0.5);
  const balanceAmount = data.dealValue - depositAmount;

  return `
PROPOSAL FOR ${data.clinicName.toUpperCase()}

Date: ${data.date}
Prepared for: ${data.doctorName || data.clinicName}

================================================================================

Dear ${data.doctorName ? `Dr. ${data.doctorName.split(' ').pop()}` : data.clinicName},

Thank you for considering us for your digital project. We are pleased to submit the following proposal for your review and consideration.

--------------------------------------------------------------------------------
PROJECT OVERVIEW
--------------------------------------------------------------------------------

Project Type: ${data.projectType}
Client: ${data.clinicName}
Scope: ${data.scope}

--------------------------------------------------------------------------------
INVESTMENT BREAKDOWN
--------------------------------------------------------------------------------

Total Project Value: ${formatCurrency(data.dealValue)}

Payment Schedule:
• 50% Deposit (To begin work): ${formatCurrency(depositAmount)}
• 50% Balance (Before final delivery): ${formatCurrency(balanceAmount)}

--------------------------------------------------------------------------------
PROJECT TIMELINE
--------------------------------------------------------------------------------

Estimated Delivery: ${data.deadline}

The timeline begins once the 50% deposit is received. We will provide regular updates throughout the development process.

--------------------------------------------------------------------------------
WHAT'S INCLUDED
--------------------------------------------------------------------------------

• Custom ${data.projectType} design tailored to your brand
• Mobile-responsive layout (works on all devices)
• Basic SEO optimization
• Professional content integration
• 2 rounds of revisions included
• Post-launch support (30 days)

--------------------------------------------------------------------------------
TERMS & CONDITIONS
--------------------------------------------------------------------------------

1. A 50% deposit is required to begin any project.
2. The balance payment must be received before the final files are delivered.
3. Two rounds of revisions are included at no extra cost.
4. Additional revisions beyond the included rounds will be charged separately.
5. Project timeline begins from the date of deposit receipt.
6. All deliverables become the property of the client after full payment.

--------------------------------------------------------------------------------
NEXT STEPS
--------------------------------------------------------------------------------

1. Review this proposal
2. Contact us to discuss any questions
3. Proceed with the 50% deposit to begin work

We look forward to working with you!

--------------------------------------------------------------------------------
CONTACT INFORMATION
--------------------------------------------------------------------------------

Prepared by: ${data.yourName}
Title: ${data.yourTitle}
Contact: ${data.yourContact}
Email: ${data.yourEmail}

================================================================================

This proposal is valid for 7 days from the date of issue.
`;
};

export const generateProposalPDF = (data: ProposalTemplateData): jsPDF => {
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
  };

  // Header
  doc.setFillColor(...C.primaryDark);
  doc.rect(0, 0, W, 3, 'F');
  doc.setFillColor(...C.primary);
  doc.rect(0, 3, W, 40, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(...C.white);
  doc.text('PROPOSAL', 15, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(data.date, 15, 30);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(data.clinicName.toUpperCase(), W - 15, 22, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(data.projectType, W - 15, 30, { align: 'right' });

  // To Section
  let y = 52;
  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 186, 25, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...C.primary);
  doc.text('PREPARED FOR', 20, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C.dark);
  doc.text(data.doctorName || data.clinicName, 20, y + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.mid);
  doc.text(data.clinicName, 20, y + 21);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...C.primary);
  doc.text('PREPARED BY', 110, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...C.dark);
  doc.text(data.yourName, 110, y + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);
  doc.text(data.yourTitle, 110, y + 21);

  // Scope Section
  y = 85;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('PROJECT SCOPE', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 40, 1, 'F');

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.dark);

  const scopeLines = doc.splitTextToSize(data.scope, 186);
  doc.text(scopeLines, 12, y);

  y += scopeLines.length * 5 + 8;

  // Investment Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('INVESTMENT', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 40, 1, 'F');

  y += 8;
  const depositAmount = Math.round(data.dealValue * 0.5);
  const balanceAmount = data.dealValue - depositAmount;

  doc.setFillColor(...C.light);
  doc.roundedRect(12, y, 186, 35, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...C.dark);
  doc.text('Total Value:', 20, y + 12);
  doc.text(formatCurrency(data.dealValue), 140, y + 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.mid);
  doc.text('50% Deposit to Start:', 20, y + 22);
  doc.setTextColor(...C.green);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(depositAmount), 140, y + 22, { align: 'right' });

  doc.setTextColor(...C.mid);
  doc.setFont('helvetica', 'normal');
  doc.text('Balance Before Delivery:', 20, y + 30);
  doc.setTextColor(...C.dark);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(balanceAmount), 140, y + 30, { align: 'right' });

  y += 45;

  // Timeline Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('PROJECT TIMELINE', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 50, 1, 'F');

  y += 8;
  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 186, 15, 3, 3, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.dark);
  doc.text('Estimated Delivery:', 20, y + 8);
  doc.setFont('helvetica', 'bold');
  doc.text(data.deadline, 70, y + 8);

  y += 25;

  // Terms Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('TERMS & CONDITIONS', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 55, 1, 'F');

  y += 8;
  const terms = [
    '1. A 50% deposit is required to begin any project.',
    '2. The balance payment must be received before final files are delivered.',
    '3. Two rounds of revisions are included at no extra cost.',
    '4. Additional revisions beyond the included rounds will be charged separately.',
    '5. All deliverables become the property of the client after full payment.'
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);

  terms.forEach((term, i) => {
    doc.text(term, 12, y + i * 6);
  });

  y += terms.length * 6 + 10;

  // Contact Section
  doc.setFillColor(...C.primary);
  doc.roundedRect(12, y, 186, 25, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...C.white);
  doc.text('Ready to start? Contact us!', 15, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`${data.yourName} | ${data.yourContact}`, 15, y + 16);
  doc.text(data.yourEmail, 15, y + 22);

  // Footer
  const footerY = 280;
  doc.setFillColor(...C.primary);
  doc.rect(0, footerY, W, 13, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.light);
  doc.text(
    'This proposal is valid for 7 days from the date of issue.',
    W / 2, footerY + 8,
    { align: 'center' }
  );

  return doc;
};