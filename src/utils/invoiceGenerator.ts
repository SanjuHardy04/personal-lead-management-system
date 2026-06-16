// FILE: src/utils/invoiceGenerator.ts
import { jsPDF } from 'jspdf';
import { Lead } from '../types';

const BOSS_PHONE = '7305479194';
const BOSS_EMAIL = 'sanju.designer001@gmail.com';

type ColorTuple = [number, number, number];

interface ColorPalette {
  primary: ColorTuple;
  primaryDark: ColorTuple;
  white: ColorTuple;
  dark: ColorTuple;
  mid: ColorTuple;
  border: ColorTuple;
  surface: ColorTuple;
  green: ColorTuple;
  light: ColorTuple;
  orange: ColorTuple;
}

const C: ColorPalette = {
  primary: [79, 70, 229],
  primaryDark: [55, 48, 163],
  white: [255, 255, 255],
  dark: [15, 23, 42],
  mid: [100, 116, 139],
  border: [226, 232, 240],
  surface: [248, 250, 252],
  green: [16, 185, 129],
  light: [238, 242, 255],
  orange: [245, 158, 11],
};

const setColor = (doc: jsPDF, c: ColorTuple) => {
  doc.setFillColor(c[0], c[1], c[2]);
  doc.setDrawColor(c[0], c[1], c[2]);
};

const setTextColor = (doc: jsPDF, c: ColorTuple) => {
  doc.setTextColor(c[0], c[1], c[2]);
};

const formatInr = (n: number) => `Rs. ${n.toLocaleString('en-IN')}`;

export const generateInvoicePDF = (lead: Lead, ownerName: string, upiId: string): jsPDF => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210;
  const ML = 15;
  const CW = W - ML * 2;

  const date = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  const safeOwnerName = (ownerName || '').trim() || 'Your Business';
  const safeUpiId = (upiId || '').trim() || 'UPI ID not configured';
  const status = lead.paymentStatus || 'Pending';
  const dealValue = lead.dealValue || 0;
  const paidAmount = lead.revenue || 0;
  const balanceAmount = Math.max(dealValue - paidAmount, 0);

  const invNumber = lead.invoiceNumber || (() => {
    const d = new Date();
    const ds = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const prefix = (lead.clinicName || 'CLI').slice(0, 3).toUpperCase();
    return `INV-${prefix}-${ds}-001`;
  })();

  const isFullyPaid = status === 'Full Paid';
  const isPending = status === 'Pending';

  const statusColor: ColorTuple = isFullyPaid ? C.green : isPending ? [239, 68, 68] : C.orange;
  const statusLabel = isFullyPaid ? 'PAID IN FULL' : isPending ? 'PENDING' : '50% PAID';

  // ── HEADER BAR ────────────────────────────────────────────────────────
  setColor(doc, C.primaryDark);
  doc.rect(0, 0, W, 3, 'F');

  setColor(doc, C.primary);
  doc.rect(0, 3, W, 30, 'F');

  // Left: owner name + pill badge + contact
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  setTextColor(doc, C.white);
  doc.text(safeOwnerName.toUpperCase(), ML, 14);

  const pillW = 46;
  setColor(doc, statusColor);
  doc.roundedRect(ML, 17, pillW, 6, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  setTextColor(doc, C.white);
  doc.text(statusLabel, ML + pillW / 2, 21.5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(199, 210, 254);
  doc.text(`${BOSS_PHONE}  |  ${BOSS_EMAIL}`, ML, 28);

  // Right: INVOICE heading + number + date
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  setTextColor(doc, C.white);
  doc.text('INVOICE', W - ML, 14, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(199, 210, 254);
  doc.text(`# ${invNumber}`, W - ML, 23, { align: 'right' });
  doc.text(date, W - ML, 28, { align: 'right' });

  // ── BILLING CARDS ────────────────────────────────────────────────────
  const infoY = 50;
  const cardH = 42;
  const cardW = 87;
  const cardPad = 6;
  const cl = 12;

  // ── Left card — BILLED TO ─────────────────────────────────────────────
  setColor(doc, C.surface);
  doc.roundedRect(cl, infoY, cardW, cardH, 3, 3, 'F');
  doc.setDrawColor(C.border[0], C.border[1], C.border[2]);
  doc.setLineWidth(0.3);
  doc.roundedRect(cl, infoY, cardW, cardH, 3, 3, 'S');
  setColor(doc, C.primary);
  doc.roundedRect(cl, infoY, 3.5, cardH, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  setTextColor(doc, C.primary);
  doc.text('BILLED TO', cl + cardPad + 2, infoY + 9);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setTextColor(doc, C.dark);
  doc.text(lead.clinicName || 'Client', cl + cardPad + 2, infoY + 17);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setTextColor(doc, C.mid);
  if (lead.doctorName) doc.text(`Dr. ${lead.doctorName}`, cl + cardPad + 2, infoY + 25);
  if (lead.city) doc.text(lead.city, cl + cardPad + 2, infoY + 33);

  // ── Right card — INVOICE DETAILS ──────────────────────────────────────
  const rl = cl + cardW + 12;

  setColor(doc, C.surface);
  doc.roundedRect(rl, infoY, cardW, cardH, 3, 3, 'F');
  doc.setDrawColor(C.border[0], C.border[1], C.border[2]);
  doc.setLineWidth(0.3);
  doc.roundedRect(rl, infoY, cardW, cardH, 3, 3, 'S');
  setColor(doc, C.primary);
  doc.roundedRect(rl, infoY, 3.5, cardH, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  setTextColor(doc, C.primary);
  doc.text('INVOICE DETAILS', rl + cardPad + 2, infoY + 9);

  const dueDate = lead.deadline
    ? new Date(lead.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Before final delivery';

  const invRows: [string, string][] = [
    ['Invoice No.', invNumber],
    ['Invoice Date', date],
    ['Due Date', dueDate],
    ['Status', status],
  ];

  const labelX = rl + cardPad + 2;
  const valueX = rl + cardW - cardPad;

  invRows.forEach(([l, v], i) => {
    const y = infoY + 17 + i * 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    setTextColor(doc, C.mid);
    doc.text(l, labelX, y);
    doc.setFont('helvetica', 'bold');
    setTextColor(doc, C.dark);
    doc.text(v, valueX, y, { align: 'right' });
  });

  // ── AMOUNT TABLE ──────────────────────────────────────────────────────
  const tblY = infoY + cardH + 35;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setTextColor(doc, C.mid);
  doc.text('Description', ML, tblY);
  doc.text('Amount', W - ML, tblY, { align: 'right' });

  doc.setDrawColor(C.border[0], C.border[1], C.border[2]);
  doc.setLineWidth(0.3);
  doc.line(ML, tblY + 4, W - ML, tblY + 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setTextColor(doc, C.dark);
  doc.text(lead.projectType || 'Custom Solution', ML, tblY + 14);
  doc.setFont('helvetica', 'bold');
  doc.text(formatInr(dealValue), W - ML, tblY + 14, { align: 'right' });

  doc.setDrawColor(C.border[0], C.border[1], C.border[2]);
  doc.setLineWidth(0.3);
  doc.line(ML, tblY + 19, W - ML, tblY + 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setTextColor(doc, C.mid);
  doc.text('Subtotal', ML, tblY + 31);
  doc.setFont('helvetica', 'bold');
  setTextColor(doc, C.dark);
  doc.text(formatInr(dealValue), W - ML, tblY + 31, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  setTextColor(doc, C.mid);
  doc.text('Amount Paid', ML, tblY + 41);
  doc.setFont('helvetica', 'bold');
  setTextColor(doc, C.green);
  doc.text(formatInr(paidAmount), W - ML, tblY + 41, { align: 'right' });

  doc.setDrawColor(C.border[0], C.border[1], C.border[2]);
  doc.setLineWidth(0.4);
  doc.line(ML, tblY + 46, W - ML, tblY + 46);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setTextColor(doc, isFullyPaid ? C.green : C.primary);
  doc.text('Balance Due', ML, tblY + 58);
  doc.text(
    isFullyPaid && balanceAmount === 0 ? 'Fully Paid' : formatInr(balanceAmount),
    W - ML, tblY + 58, { align: 'right' }
  );

  // ── PAYMENT LINE ──────────────────────────────────────────────────────
  let contentBottom = tblY + 62;

  if (!isFullyPaid && balanceAmount > 0) {
    const payY = tblY + 78;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setTextColor(doc, C.primary);
    doc.text('Pay via UPI:', ML, payY);

    doc.setFont('helvetica', 'normal');
    setTextColor(doc, C.dark);
    doc.text(safeUpiId, ML + 22, payY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    setTextColor(doc, C.mid);
    doc.text('Share screenshot on WhatsApp: ' + BOSS_PHONE, ML, payY + 8);

    contentBottom = payY + 8;
  }

  // ── FOOTER ───────────────────────────────────────────────────────────
  const footerY = Math.max(contentBottom + 15, 248);

  setColor(doc, C.primary);
  doc.rect(0, footerY, W, 13, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  setTextColor(doc, [199, 210, 254]);
  doc.text(
    `${safeOwnerName}  |  ${BOSS_PHONE}  |  ${BOSS_EMAIL}`,
    W / 2, footerY + 4.5,
    { align: 'center' }
  );
  doc.text(
    `Document: INVOICE  |  Created for: Dr. ${lead.doctorName || ''} - ${lead.clinicName || ''}  |  Date: ${date}  |  Version: 1.0  |  Confidential`,
    W / 2, footerY + 10,
    { align: 'center' }
  );

  return doc;
};
