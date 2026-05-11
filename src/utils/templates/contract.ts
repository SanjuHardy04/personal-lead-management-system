// FILE: src/utils/templates/contract.ts
// Contract Template - Static legal document with variable replacement

import { jsPDF } from 'jspdf';
import { Lead } from '../../types';
import { formatCurrency } from '../calculations';
import { useSettingsStore } from '../../store/settingsStore';

export interface ContractTemplateData {
  clientName: string;
  clientDoctorName: string;
  clientCity: string;
  projectType: string;
  totalPrice: number;
  depositAmount: number;
  balanceAmount: number;
  deadline: string;
  yourName: string;
  yourTitle: string;
  yourContact: string;
  yourAddress: string;
  date: string;
  revisionRounds: number;
}

export const fillContractTemplate = (lead: Lead): ContractTemplateData => {
  let settings = { name: '', niche: '', googleMeetLink: '', revisionRoundsFree: 2 };
  try {
    const owner = useSettingsStore.getState().owner;
    if (owner) {
      settings = { ...settings, ...owner };
    }
  } catch (e) {
    console.warn('Settings not loaded, using defaults for contract');
  }
  const now = new Date();
  const totalPrice = lead.dealValue || 0;
  const depositAmount = Math.round(totalPrice * 0.5);
  const balanceAmount = totalPrice - depositAmount;
  
  const formatDate = (d: Date) => d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  return {
    clientName: lead.clinicName || 'Client',
    clientDoctorName: lead.doctorName || '',
    clientCity: lead.city || '',
    projectType: lead.projectType || 'Website Development',
    totalPrice,
    depositAmount,
    balanceAmount,
    deadline: lead.deadline ? formatDate(new Date(lead.deadline)) : 'Within 2-3 weeks from project start',
    yourName: settings.name || 'Your Name',
    yourTitle: settings.niche || 'Web Strategist & Digital Partner',
    yourContact: settings.googleMeetLink || 'Contact via email',
    yourAddress: `${settings.name || 'Your Name'}, Tamil Nadu, India`,
    date: formatDate(now),
    revisionRounds: settings.revisionRoundsFree || 2
  };
};

export const generateContractText = (data: ContractTemplateData): string => {
  return `
SERVICE AGREEMENT CONTRACT

Date: ${data.date}

================================================================================

THIS SERVICE AGREEMENT ("Agreement") is made on ${data.date} between:

SERVICE PROVIDER:
${data.yourName}
${data.yourTitle}
Address: ${data.yourAddress}
Contact: ${data.yourContact}

AND

CLIENT:
${data.clientDoctorName ? `Dr. ${data.clientDoctorName}` : data.clientName}
Business: ${data.clientName}
City: ${data.clientCity}

================================================================================

1. SCOPE OF WORK

1.1 The Service Provider agrees to provide ${data.projectType} services to the Client as described in the proposal shared separately.

1.2 The project includes custom design, development, and deployment as mutually agreed upon by both parties.

2. PAYMENT TERMS

2.1 Total Project Cost: ${formatCurrency(data.totalPrice)}

2.2 Payment Schedule:
   • 50% Deposit (Due Now): ${formatCurrency(data.depositAmount)}
   • 50% Balance (Before Final Delivery): ${formatCurrency(data.balanceAmount)}

2.3 The deposit amount is non-refundable once work has commenced.

2.4 Final payment must be received before the delivery of all project files and assets.

3. PROJECT TIMELINE

3.1 Estimated Completion: ${data.deadline}

3.2 The timeline begins from the date of deposit receipt.

3.3 Delays caused by the client (non-response for more than 7 days) may extend the timeline accordingly.

4. REVISIONS

4.1 ${data.revisionRounds} rounds of revisions are included at no additional cost.

4.2 Additional revisions beyond the included rounds will be charged at ${formatCurrency(500)} per revision round.

4.3 Major scope changes beyond the original agreement may incur additional charges.

5. OWNERSHIP & DELIVERABLES

5.1 Upon receipt of full payment, all deliverables become the sole property of the Client.

5.2 The Service Provider retains the right to display the project in their portfolio unless otherwise agreed.

5.3 The Client agrees not to resell or redistribute the deliverables to third parties.

6. CANCELLATION

6.1 If the Client cancels the project:
   • Deposit paid is non-refundable
   • Work completed up to the point of cancellation must be paid in full

6.2 If the Service Provider cancels:
   • Full refund of any deposit paid
   • All completed work will be handed over

7. CONFIDENTIALITY

7.1 Both parties agree to keep confidential any proprietary information shared during the project.

7.2 The Service Provider agrees not to share Client information with third parties.

8. WARRANTIES

8.1 The Service Provider warrants that the work will be original and not infringe upon any third-party rights.

8.2 The Service Provider provides a 30-day post-launch support period for bug fixes only.

9. AGREEMENT

9.1 This Agreement represents the entire agreement between the parties.

9.2 Any amendments to this Agreement must be made in writing and signed by both parties.

================================================================================

By proceeding with the deposit payment, the Client acknowledges acceptance of these terms and conditions.

================================================================================

SERVICE PROVIDER SIGNATURE:

Name: ${data.yourName}
Title: ${data.yourTitle}
Date: ${data.date}
Signature: _______________________

--------------------------------------------------------------------------------

CLIENT SIGNATURE:

Name: ${data.clientDoctorName ? `Dr. ${data.clientDoctorName}` : data.clientName}
Business: ${data.clientName}
Date: ${data.date}
Signature: _______________________

================================================================================

Thank you for your trust and business!
${data.yourName}
${data.yourContact}
`;
};

export const generateContractPDF = (data: ContractTemplateData): jsPDF => {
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
    red: [239, 68, 68] as [number, number, number],
    light: [238, 242, 255] as [number, number, number],
  };

  // Header
  doc.setFillColor(...C.primaryDark);
  doc.rect(0, 0, W, 3, 'F');
  doc.setFillColor(...C.primary);
  doc.rect(0, 3, W, 35, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...C.white);
  doc.text('SERVICE AGREEMENT', W / 2, 18, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Contract Date: ${data.date}`, W / 2, 28, { align: 'center' });

  // Parties Section
  let y = 45;

  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 87, 40, 3, 3, 'F');
  doc.setDrawColor(...C.border);
  doc.setLineWidth(0.3);
  doc.roundedRect(12, y, 87, 40, 3, 3, 'S');

  doc.setFillColor(...C.primary);
  doc.roundedRect(12, y, 3.5, 40, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...C.primary);
  doc.text('SERVICE PROVIDER', 20, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...C.dark);
  doc.text(data.yourName, 20, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);
  doc.text(data.yourTitle, 20, y + 23);
  doc.text(data.yourAddress, 20, y + 30);
  doc.text(data.yourContact, 20, y + 37);

  doc.setFillColor(...C.surface);
  doc.roundedRect(111, y, 87, 40, 3, 3, 'F');
  doc.roundedRect(111, y, 87, 40, 3, 3, 'S');
  doc.setFillColor(...C.green);
  doc.roundedRect(111, y, 3.5, 40, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...C.green);
  doc.text('CLIENT', 119, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...C.dark);
  doc.text(data.clientDoctorName ? `Dr. ${data.clientDoctorName}` : data.clientName, 119, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);
  doc.text(data.clientName, 119, y + 23);
  doc.text(data.clientCity, 119, y + 30);

  // Project Details
  y = 95;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('PROJECT DETAILS', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 50, 1, 'F');

  y += 10;
  doc.setFillColor(...C.light);
  doc.roundedRect(12, y, 186, 20, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...C.dark);
  doc.text('Project Type:', 20, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.text(data.projectType, 70, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.text('Deadline:', 20, y + 15);
  doc.setFont('helvetica', 'normal');
  doc.text(data.deadline, 70, y + 15);

  // Payment Section
  y += 30;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('PAYMENT TERMS', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 50, 1, 'F');

  y += 10;
  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 186, 35, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...C.dark);
  doc.text('Total Value:', 20, y + 12);
  doc.text(formatCurrency(data.totalPrice), 140, y + 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);
  doc.text('Deposit (50%):', 20, y + 22);
  doc.setTextColor(...C.green);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(data.depositAmount), 140, y + 22, { align: 'right' });

  doc.setTextColor(...C.mid);
  doc.setFont('helvetica', 'normal');
  doc.text('Balance (50%):', 20, y + 30);
  doc.setTextColor(...C.dark);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(data.balanceAmount), 140, y + 30, { align: 'right' });

  // Terms
  y += 45;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('TERMS & CONDITIONS', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 60, 1, 'F');

  y += 10;
  const terms = [
    `1. ${data.revisionRounds} rounds of revisions included. Additional: ₹500/round.`,
    '2. Deposit non-refundable once work commences.',
    '3. Full payment required before final file delivery.',
    '4. 30-day post-launch support for bug fixes only.',
    '5. Client owns all deliverables after full payment.'
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);

  terms.forEach((term, i) => {
    doc.text(term, 12, y + i * 7);
  });

  y += terms.length * 7 + 10;

  // Signatures
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('SIGNATURES', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 40, 1, 'F');

  y += 10;

  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 87, 35, 3, 3, 'F');
  doc.setFillColor(...C.light);
  doc.roundedRect(111, y, 87, 35, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...C.dark);
  doc.text('Service Provider', 20, y + 10);
  doc.text('Client', 119, y + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);
  doc.text(data.yourName, 20, y + 18);
  doc.text(data.clientDoctorName || data.clientName, 119, y + 18);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...C.dark);
  doc.text('Date:', 20, y + 28);
  doc.text('Signature:', 20, y + 33);

  doc.text('Date:', 119, y + 28);
  doc.text('Signature:', 119, y + 33);

  // Footer
  const footerY = 285;
  doc.setFillColor(...C.primary);
  doc.rect(0, footerY, W, 13, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.light);
  doc.text(
    'By proceeding with payment, the Client acknowledges acceptance of these terms.',
    W / 2, footerY + 8,
    { align: 'center' }
  );

  return doc;
};