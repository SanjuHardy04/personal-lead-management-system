// FILE: src/utils/invoiceGenerator.ts
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Lead } from '../types';
import { formatCurrency } from './calculations';

// jsPDF's built-in Helvetica font doesn't render ₹ — it shows as ¹
// Replace with "Rs." for clean PDF output
const pdfCurrency = (n: number) => formatCurrency(n).replace('₹', 'Rs.');

export const generateInvoicePDF = (lead: Lead, ownerName: string, upiId: string): jsPDF => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210;

  const date = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  const safeOwnerName = (ownerName || '').trim() || 'Your Business';
  const safeUpiId    = (upiId || '').trim()    || 'UPI ID not configured — update in Settings';
  const status       = lead.paymentStatus || 'Pending';
  const dealValue    = lead.dealValue || 0;

  // "Paid to Date" always reflects the exact Revenue Collected field the user entered.
  // The status badge (Full Paid / 50% Paid) is displayed separately and doesn't
  // override the actual amount received.
  const paidAmount    = lead.revenue || 0;
  const balanceAmount = Math.max(dealValue - paidAmount, 0);

  // ── Palette ────────────────────────────────────────────────────────────
  const C = {
    indigo:     [79,  70,  229] as [number,number,number],
    indigoDark: [55,  48,  163] as [number,number,number],
    indigoLight:[238, 242, 255] as [number,number,number],
    indigoPale: [199, 210, 254] as [number,number,number],
    white:      [255, 255, 255] as [number,number,number],
    dark:       [15,  23,  42]  as [number,number,number],
    mid:        [100, 116, 139] as [number,number,number],
    border:     [226, 232, 240] as [number,number,number],
    surface:    [248, 250, 252] as [number,number,number],
    green:      [16,  185, 129] as [number,number,number],
    amber:      [245, 158,  11] as [number,number,number],
    red:        [239,  68,  68] as [number,number,number],
  };

  const statusColor =
    status === 'Full Paid'  ? C.green :
    status === '50% Paid'   ? C.amber : C.red;

  // ── HEADER BLOCK ───────────────────────────────────────────────────────
  doc.setFillColor(...C.indigoDark);
  doc.rect(0, 0, W, 3, 'F');

  doc.setFillColor(...C.indigo);
  doc.rect(0, 3, W, 52, 'F');

  // Owner name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...C.white);
  doc.text(safeOwnerName.toUpperCase(), 15, 24);

  // Tagline
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...C.indigoPale);
  doc.text('Elite Project Strategist  &  Digital Masterpiece Director', 15, 32);

  // "INVOICE" — right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(...C.white);
  doc.text('INVOICE', W - 15, 24, { align: 'right' });

  // Invoice number — right
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.indigoPale);
  doc.text(`# ${lead.invoiceNumber || 'N/A'}`, W - 15, 32, { align: 'right' });

  // Date — right
  doc.text(date, W - 15, 39, { align: 'right' });

  // Status pill
  const pillW = 34;
  doc.setFillColor(...statusColor);
  doc.roundedRect(W - 15 - pillW, 44, pillW, 7, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...C.white);
  doc.text(status.toUpperCase(), W - 15 - pillW / 2, 49, { align: 'center' });

  // ── BILLING CARDS ──────────────────────────────────────────────────────
  // Left card — BILLED TO
  doc.setFillColor(...C.surface);
  doc.roundedRect(12, 63, 87, 40, 3, 3, 'F');
  doc.setDrawColor(...C.border);
  doc.setLineWidth(0.3);
  doc.roundedRect(12, 63, 87, 40, 3, 3, 'S');
  // accent bar
  doc.setFillColor(...C.indigo);
  doc.roundedRect(12, 63, 3.5, 40, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...C.indigo);
  doc.text('BILLED TO', 20, 72);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...C.dark);
  doc.text(lead.clinicName || 'Client', 20, 80);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...C.mid);
  if (lead.doctorName) doc.text(`Dr. ${lead.doctorName}`, 20, 87.5);
  if (lead.city)       doc.text(lead.city, 20, 94.5);

  // Right card — INVOICE DETAILS
  doc.setFillColor(...C.surface);
  doc.roundedRect(111, 63, 87, 40, 3, 3, 'F');
  doc.setDrawColor(...C.border);
  doc.roundedRect(111, 63, 87, 40, 3, 3, 'S');
  doc.setFillColor(...C.indigo);
  doc.roundedRect(111, 63, 3.5, 40, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...C.indigo);
  doc.text('INVOICE DETAILS', 119, 72);

  const detailRows: [string, string][] = [
    ['Invoice No.', lead.invoiceNumber || 'N/A'],
    ['Issue Date',  date],
    ['Status',      status],
  ];
  detailRows.forEach(([label, value], i) => {
    const y = 80 + i * 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...C.mid);
    doc.text(label, 119, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...C.dark);
    doc.text(value, 195, y, { align: 'right' });
  });

  // ── ITEMS TABLE ─────────────────────────────────────────────────────────
  autoTable(doc, {
    startY: 113,
    head: [['Description', 'Service Type', 'Qty', 'Amount']],
    body: [[
      'Digital Growth Pack',
      lead.projectType || 'Custom Solution',
      '1',
      pdfCurrency(dealValue)
    ]],
    headStyles: {
      fillColor: C.indigo,
      textColor: C.white,
      fontStyle: 'bold',
      fontSize: 9,
      cellPadding: { top: 5, bottom: 5, left: 5, right: 5 },
    },
    bodyStyles: {
      fontSize: 9.5,
      textColor: C.dark,
      cellPadding: { top: 7, bottom: 7, left: 5, right: 5 },
    },
    columnStyles: {
      0: { cellWidth: 75 },
      1: { cellWidth: 53 },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 37, halign: 'right', fontStyle: 'bold' },
    },
    alternateRowStyles: { fillColor: C.white },
    tableLineColor: C.border,
    tableLineWidth: 0.3,
    margin: { left: 12, right: 12 },
  });

  const tableEnd: number = (doc as any).lastAutoTable?.finalY ?? 140;

  // ── PAYMENT SCHEDULE ────────────────────────────────────────────────────
  // Shows the two milestones with live paid / pending status
  const half     = Math.round(dealValue / 2);
  const m1Paid   = paidAmount >= half;
  const m2Paid   = paidAmount >= dealValue;

  // Section label
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...C.indigo);
  doc.text('PAYMENT SCHEDULE', 12, tableEnd + 11);

  autoTable(doc, {
    startY: tableEnd + 14,
    head: [['#', 'Milestone', 'Amount', 'Status']],
    body: [
      ['01', '50% Upfront  —  Due at Project Start',    pdfCurrency(half),            m1Paid ? 'PAID' : 'PENDING'],
      ['02', '50% Final  —  Due Before Final Delivery',  pdfCurrency(dealValue - half), m2Paid ? 'PAID' : 'PENDING'],
    ],
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: C.mid,
      fontStyle:  'bold',
      fontSize:   7.5,
      cellPadding: { top: 4, bottom: 4, left: 5, right: 5 },
    },
    bodyStyles: {
      fontSize:    9,
      textColor:   C.dark,
      cellPadding: { top: 5.5, bottom: 5.5, left: 5, right: 5 },
    },
    columnStyles: {
      0: { cellWidth: 16, halign: 'center', fontSize: 8, textColor: C.mid },
      1: { cellWidth: 108 },
      2: { cellWidth: 32, halign: 'right', fontStyle: 'bold' },
      3: { cellWidth: 28, halign: 'center', fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      if (data.column.index === 3 && data.section === 'body') {
        const paid = String(data.cell.raw) === 'PAID';
        data.cell.styles.textColor = paid ? C.green : C.amber;
        data.cell.styles.fillColor = paid ? [240, 253, 244] : [255, 251, 235];
      }
    },
    tableLineColor: C.border,
    tableLineWidth: 0.3,
    margin: { left: 12, right: 12 },
  });

  const scheduleEnd: number = (doc as any).lastAutoTable?.finalY ?? tableEnd + 50;

  // ── TOTALS BOX ──────────────────────────────────────────────────────────
  const totY = scheduleEnd + 10;
  const boxX = W - 12 - 82;

  doc.setFillColor(...C.surface);
  doc.roundedRect(boxX, totY, 82, 46, 3, 3, 'F');
  doc.setDrawColor(...C.border);
  doc.setLineWidth(0.3);
  doc.roundedRect(boxX, totY, 82, 46, 3, 3, 'S');

  const rLabel = boxX + 8;
  const rValue = boxX + 79;

  // Subtotal
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...C.mid);
  doc.text('Subtotal', rLabel, totY + 11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...C.dark);
  doc.text(pdfCurrency(dealValue), rValue, totY + 11, { align: 'right' });

  // Paid
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...C.mid);
  doc.text('Amount Paid', rLabel, totY + 21);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...C.green);
  doc.text(`- ${pdfCurrency(paidAmount)}`, rValue, totY + 21, { align: 'right' });

  // Divider
  doc.setDrawColor(...C.border);
  doc.setLineWidth(0.4);
  doc.line(rLabel, totY + 27, rValue, totY + 27);

  // Balance Due — filled indigo strip inside the box
  doc.setFillColor(...C.indigo);
  doc.roundedRect(boxX, totY + 29, 82, 17, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.white);
  doc.text('Balance Due', rLabel, totY + 40);
  doc.text(pdfCurrency(balanceAmount), rValue, totY + 40, { align: 'right' });

  // ── UPI LINE — single clean line, only when balance is still owed ─────────
  // Replaces the old heavy box — no overflow risk, no clutter when fully paid.
  const totalsEnd = totY + 46;
  let contentBottom = totalsEnd;

  if (balanceAmount > 0) {
    const upiY = totalsEnd + 12;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...C.mid);
    doc.text('Pay via UPI:', 12, upiY);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...C.indigo);
    doc.text(safeUpiId, 38, upiY);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...C.mid);
    doc.text('Share payment screenshot for faster processing.', 12, upiY + 7);

    contentBottom = upiY + 7;
  }

  // ── FOOTER — dynamic position, always below all content ────────────────
  const footerY = Math.max(contentBottom + 14, 272);

  doc.setFillColor(...C.indigo);
  doc.rect(0, footerY, W, 13, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.indigoPale);
  doc.text(
    "Thank you for your business — Let's build something great together.",
    W / 2, footerY + 8,
    { align: 'center' }
  );

  return doc;
};
