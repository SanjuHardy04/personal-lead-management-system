import { jsPDF } from 'jspdf';
import { Lead } from '../../types';
import { useSettingsStore } from '../../store/settingsStore';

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

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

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

  return {
    clientName: lead.clinicName || 'Client',
    clientDoctorName: lead.doctorName || '',
    projectType: lead.projectType || 'Website Development',
    dealValue: lead.dealValue || 0,
    startDate: lead.startDate ? formatDate(new Date(lead.startDate)) : formatDate(now),
    deadline: lead.deadline ? formatDate(new Date(lead.deadline)) : 'N/A',
    completedDate: formatDate(now),
    deliverables: [
      '12-page dental clinic website (Home, About, Services, Service Detail, Team, Blog, Blog Post, Book Appointment, Testimonials, Privacy Policy, Terms & Conditions, 404 page)',
      'Mobile-responsive layout (iPhone, Android, iPad, desktop)',
      'SEO optimization with AI-powered discovery tags and schema markup',
      'Blog section with 6 pre-written dental articles',
      'Before/After slider for dental gallery',
      'Animations and smooth page transitions',
      'WhatsApp click-to-chat button on all pages',
      'Google Maps integration on Book Appointment page',
      'Complete source code and all project files',
      'Written instructions (PDF guide) on how to update the website',
    ],
    accessDetails: [
      'Website Live URL: Provided on completion',
      'Cloudflare Pages (Hosting): Free — access details in welcome email',
      'Formspree (Booking Backend): Free — form submission credentials',
      'Domain Registrar: Login credentials provided separately',
    ],
    supportPeriod: '30 days',
    yourName: settings.name || 'Sanju',
    yourTitle: settings.niche || 'Web Strategist & Digital Partner',
    yourContact: BOSS_PHONE,
    yourEmail: BOSS_EMAIL,
    date: formatDate(now),
  };
};

export const generateHandoverText = (data: HandoverTemplateData): string => {
  const clientFirstName = data.clientDoctorName ? data.clientDoctorName.split(' ').pop() : data.clientName;
  const dealValueText = `Rs. ${data.dealValue.toLocaleString('en-IN')}`;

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
Total Value: ${dealValueText}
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

* Free Support Period: ${data.supportPeriod} from project completion
* Support Includes: Bug fixes and critical issue resolution
* Support Does NOT Include: New features, design changes, or hosting issues

For any support requests, please contact: ${data.yourContact}

================================================================================

IMPORTANT NOTES

1. BACKUPS: We recommend maintaining regular backups of your website files.
2. SECURITY: Keep your login credentials secure and change passwords regularly.
3. UPDATES: Keep your website content fresh by adding new services and blog posts regularly.
4. HOSTING: Ensure your domain renewal is handled on time to avoid downtime.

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
  const H = 297;
  const MARGIN_LEFT = 12;
  const MARGIN_RIGHT = 12;
  const CONTENT_WIDTH = W - MARGIN_LEFT - MARGIN_RIGHT;
  const PAGE_BOTTOM = 270;
  const FOOTER_HEIGHT = 14;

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

  let y = 15;
  let page = 1;

  function setColor(color: ColorTuple): void {
    doc.setFillColor(color[0], color[1], color[2]);
  }

  function setTextColor(color: ColorTuple): void {
    doc.setTextColor(color[0], color[1], color[2]);
  }

  function checkPage(requiredSpace: number = 15): void {
    if (y + requiredSpace > PAGE_BOTTOM) {
      setColor(C.primary);
      doc.rect(0, PAGE_BOTTOM + 4, W, FOOTER_HEIGHT, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      setTextColor(C.white);
      doc.text(
        `Page ${page}  |  Project Handover - ${data.clientName}`,
        W / 2,
        PAGE_BOTTOM + 11,
        { align: 'center' }
      );
      doc.addPage();
      page++;
      y = 15;
    }
  }

  function addHeading(text: string, spacing: number = 8): void {
    checkPage(12 + spacing);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    setTextColor(C.primary);
    doc.text(text, MARGIN_LEFT, y);
    y += 12 * 0.3 + spacing;
  }

  function addText(text: string, fontSize: number = 8, spacing: number = 4): void {
    checkPage(fontSize + spacing);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    setTextColor(C.dark);
    const lines = doc.splitTextToSize(text, CONTENT_WIDTH);
    doc.text(lines, MARGIN_LEFT, y);
    y += lines.length * (fontSize * 0.35) + spacing;
  }

  function addBulletItem(text: string, indent: number = 0, fontSize: number = 8): void {
    checkPage(fontSize + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    setTextColor(C.dark);
    const lines = doc.splitTextToSize(text, CONTENT_WIDTH - 5 - indent);
    doc.text('\u2022', MARGIN_LEFT + 3 + indent, y);
    doc.text(lines, MARGIN_LEFT + 8 + indent, y);
    y += Math.max(1, lines.length) * (fontSize * 0.35) + 2;
  }

  function addBox(
    content: string[],
    bgColor: ColorTuple,
    padding: number = 5,
    fontSize: number = 8,
    halign: 'left' | 'center' = 'left'
  ): void {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    const textWidth = CONTENT_WIDTH - padding * 2;
    const wrappedLines: string[] = [];
    content.forEach((line) => {
      const parts = doc.splitTextToSize(line, textWidth);
      parts.forEach((p: string) => wrappedLines.push(p));
    });
    const lineHeight = fontSize * 0.5;
    const totalHeight = wrappedLines.length * lineHeight + padding * 2;
    checkPage(totalHeight + 5);
    setColor(bgColor);
    doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH, totalHeight, 3, 3, 'F');
    const contentHeight = wrappedLines.length * lineHeight;
    let boxY = y + (totalHeight - contentHeight) / 2 + fontSize * 0.35;
    wrappedLines.forEach((line) => {
      setTextColor(C.dark);
      const x = halign === 'center' ? MARGIN_LEFT + CONTENT_WIDTH / 2 : MARGIN_LEFT + padding;
      doc.text(line, x, boxY, halign === 'center' ? { align: 'center' } : undefined);
      boxY += lineHeight;
    });
    y += totalHeight + 6;
  }

  function addSpacer(height: number = 5): void {
    y += height;
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // HEADER
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  setColor(C.primaryDark);
  doc.rect(0, 0, W, 3, 'F');
  setColor(C.primary);
  doc.rect(0, 3, W, 42, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  setTextColor(C.white);
  doc.text('PROJECT HANDOVER', W / 2, 20, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Congratulations on project completion!', W / 2, 30, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(data.clientName.toUpperCase(), W / 2, 40, { align: 'center' });

  y = 52;

  // Project Summary Box
  checkPage(30);
  setColor(C.surface);
  doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH, 28, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setTextColor(C.primary);
  doc.text('PROJECT SUMMARY', MARGIN_LEFT + 8, y + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setTextColor(C.dark);
  doc.text('Project Type:', MARGIN_LEFT + 8, y + 15);
  doc.setFont('helvetica', 'normal');
  doc.text(data.projectType, MARGIN_LEFT + 45, y + 15);

  doc.setFont('helvetica', 'bold');
  doc.text('Total Value:', MARGIN_LEFT + 110, y + 15);
  setTextColor(C.green);
  doc.text(`Rs. ${data.dealValue.toLocaleString('en-IN')}`, MARGIN_LEFT + 148, y + 15);

  setTextColor(C.dark);
  doc.setFont('helvetica', 'bold');
  doc.text('Completed:', MARGIN_LEFT + 8, y + 23);
  doc.setFont('helvetica', 'normal');
  doc.text(data.completedDate, MARGIN_LEFT + 45, y + 23);

  y += 36;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // DELIVERABLES
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('DELIVERABLES COMPLETED');

  data.deliverables.forEach((item) => {
    addBulletItem(item, 0, 7.5);
  });
  y += 2;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ACCESS & CREDENTIALS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('ACCESS & CREDENTIALS');

  setColor(C.surface);
  doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH, 32, 3, 3, 'F');
  setColor(C.primary);
  doc.roundedRect(MARGIN_LEFT, y, 3.5, 32, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setTextColor(C.primary);
  doc.text('IMPORTANT', MARGIN_LEFT + 8, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setTextColor(C.dark);

  data.accessDetails.forEach((detail, i) => {
    doc.text(`\u2022 ${detail}`, MARGIN_LEFT + 8, y + 14 + i * 5);
  });

  y += 38;

  addText('Important: Please change all passwords immediately after receiving them.', 7.5, 6);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SUPPORT INFORMATION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('SUPPORT INFORMATION');

  checkPage(25);
  setColor(C.surface);
  doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH, 35, 3, 3, 'F');

  setColor(C.green);
  doc.roundedRect(MARGIN_LEFT + 8, y + 7, 45, 20, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setTextColor(C.white);
  doc.text('FREE SUPPORT', MARGIN_LEFT + 30, y + 17, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setTextColor(C.dark);
  doc.text(data.supportPeriod, MARGIN_LEFT + 68, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setTextColor(C.mid);
  doc.text('from project completion', MARGIN_LEFT + 68, y + 23);

  y += 42;

  addText('Support includes: Bug fixes and critical issue resolution', 8, 3);
  addText('Support does NOT include: New features, design changes, or hosting issues', 8, 6);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // IMPORTANT NOTES
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('IMPORTANT NOTES');

  const notes: [string, string][] = [
    ['BACKUPS', 'Maintain regular backups of your website'],
    ['SECURITY', 'Keep your login credentials secure and change passwords regularly'],
    ['UPDATES', 'Keep your website content fresh by adding new services and blog posts regularly'],
    ['HOSTING', 'Ensure your domain renewal is handled on time to avoid downtime'],
    ['SUPPORT', 'For support, contact us via WhatsApp or email'],
  ];

  notes.forEach(([label, desc]) => {
    checkPage(7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setTextColor(C.dark);
    doc.text(`${label}:`, MARGIN_LEFT + 3, y);
    doc.setFont('helvetica', 'normal');
    setTextColor(C.mid);
    const descLines = doc.splitTextToSize(desc, CONTENT_WIDTH - 55);
    doc.text(descLines, MARGIN_LEFT + 30, y);
    y += Math.max(1, descLines.length) * 3 + 4;
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // CONTACT SECTION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  checkPage(25);
  setColor(C.primary);
  doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH, 22, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setTextColor(C.white);
  doc.text('For support, contact:', MARGIN_LEFT + 8, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`${data.yourName}  |  ${data.yourContact}  |  ${data.yourEmail}`, MARGIN_LEFT + 8, y + 16);

  y += 28;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // FINAL FOOTER
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  setColor(C.primary);
  doc.rect(0, H - FOOTER_HEIGHT, W, FOOTER_HEIGHT, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  setTextColor(C.white);
  doc.text(
    `Page ${page}  |  Thank you for your business! Wishing you tremendous success.`,
    W / 2,
    H - 3,
    { align: 'center' }
  );

  return doc;
};
