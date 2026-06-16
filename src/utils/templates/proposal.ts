// FILE: src/utils/templates/proposal.ts [PRODUCTION-READY - ALL BUGS FIXED]
// Proposal Template — Professional PDF generation with complete layout control

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Lead } from '../../types';
import { formatCurrency } from '../calculations';
import { useSettingsStore } from '../../store/settingsStore';

const BOSS_PHONE = '7305479194';
const BOSS_EMAIL = 'sanju.designer001@gmail.com';
const BOSS_PORTFOLIO = 'https://sanju-hardy-portfolio.vercel.app/';

// Type-safe color definition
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

function getInitials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 4);
}

function getLastName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts.length > 1 ? (parts[parts.length - 1] ?? fullName) : fullName;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export interface ProposalTemplateData {
  clinicInitials: string;
  date: string;
  datePlus7: string;
  yourName: string;
  yourPhone: string;
  yourEmail: string;
  yourPortfolio: string;
  yourUpi: string;
  clientFullName: string;
  clientLastName: string;
  clinicName: string;
  city: string;
  clientPhone: string;
  dealValue: number;
  depositAmount: number;
  balanceAmount: number;
}

export const fillProposalTemplate = (lead: Lead): ProposalTemplateData => {
  const settings = useSettingsStore.getState().owner;
  const now = new Date();
  const dealValue = lead.dealValue || 0;
  const depositAmount = Math.round(dealValue * 0.5);
  const balanceAmount = dealValue - depositAmount;
  const doctorName = (lead.doctorName || '').trim();
  const clinicName = (lead.clinicName || 'Your Clinic').trim();

  return {
    clinicInitials: getInitials(clinicName),
    date: formatDate(now),
    datePlus7: formatDate(addDays(now, 7)),
    yourName: settings.name || 'Sanju',
    yourPhone: BOSS_PHONE,
    yourEmail: BOSS_EMAIL,
    yourPortfolio: BOSS_PORTFOLIO,
    yourUpi: settings.upiId || '7305479194@paytm',
    clientFullName: doctorName || 'Doctor',
    clientLastName: doctorName ? getLastName(doctorName) : clinicName,
    clinicName: clinicName,
    city: (lead.city || 'Your City').trim(),
    clientPhone: (lead.phone || '').trim(),
    dealValue,
    depositAmount,
    balanceAmount,
  };
};

// Markdown template (kept for text generation)
const TEMPLATE = `
# WEBSITE DESIGN PROPOSAL

---

**Proposal No.:** \`[CLINIC_INITIALS]-001\`
**Date:** \`[DATE]\`
**Valid Until:** \`[DATE + 7 DAYS]\`
**Prepared By:** \`[YOUR_NAME]\`
**Phone / WhatsApp:** \`[YOUR_PHONE]\`
**Email:** \`[YOUR_EMAIL]\`
**Portfolio:** \`[YOUR_PORTFOLIO]\`

---

## PREPARED FOR

| | |
|---|---|
| **Client Name** | Dr. \`[CLIENT_FULL_NAME]\` |
| **Clinic Name** | \`[CLINIC_NAME]\` |
| **City** | \`[CITY]\`, Tamil Nadu, India |
| **Phone** | \`[CLIENT_PHONE]\` |

---

## DEAR DR. \`[CLIENT_LAST_NAME]\`,

Right now, patients in your city are searching Google for "best dentist near me" — and choosing the clinic that shows up with a professional website. This proposal is about making sure that clinic is yours.

We will build you a complete, professional 12-page dental clinic website — **delivered in 3 days, for less than the cost of a single crown procedure.** Everything is included. No surprises.

---

## 1. PROJECT OVERVIEW

| Field | Details |
|---|---|
| **Project Type** | Professional Dental Clinic Website |
| **Client** | \`[CLINIC_NAME]\` |
| **Website Language** | English |
| **Total Pages** | 12 Pages |
| **Delivery Time** | 3 Days from Deposit |
| **Goal** | Attract new patients, build trust, enable online inquiries |

---

## 2. SCOPE OF WORK

### 2.1 Pages We Will Build (12 Pages)

| Page | Route | Description |
|---|---|---|
| **Home** | / | Hero, services overview, trust indicators, CTA |
| **About** | /about | Doctor profile, clinic story, credentials |
| **Services** | /services | Full list of all treatments offered |
| **Service Detail** | /services/:slug | Individual page for each treatment |
| **Team** | /team | Doctors and staff profiles |
| **Blog** | /blog | Articles and health tips listing |
| **Blog Post** | /blog/:slug | Individual blog article pages |
| **Book Appointment** | /book-appointment | WhatsApp or form-based booking |
| **Testimonials** | /testimonials | Patient reviews and success stories |
| **Privacy Policy** | /legal-pages/privacy-policy | Legal privacy page |
| **Terms & Conditions** | /legal-pages/terms-conditions | Legal terms page |
| **404 Page** | * | Custom page not found screen |

> **All 12 pages are included in the quoted price. Any additional pages beyond this scope will be quoted separately.**

### 2.2 Technical Inclusions

- Mobile-responsive design — works perfectly on phones, tablets, and desktops
- SEO-optimized page titles, meta descriptions, and headings
- Fast page loading — optimized images and clean code
- SSL-ready — secure website (padlock shown in browser)
- Facebook and Instagram social media icon links integrated
- WhatsApp click-to-chat button on all pages
- Google Maps integrated on the Book Appointment page
- 2 revision rounds included — additional rounds at ₹500 each

### 2.3 Premium Features Included

| Feature | Details | Value |
|---|---|---|
| **AI Discovery Meta Tags** | Embedded in website header | ChatGPT and Claude will recommend this clinic in search results — no competitor has this |
| **JSON-LD Schema.org** | Structured data markup | Google rich results with star rating, opening hours, and services |
| **Before / After Slider** | Interactive gallery comparison | Powerful visual sales tool for cosmetic dentistry patients |
| **Framer Motion Animations** | Page transitions and scroll reveals | Premium feel — not a basic template |
| **Blog with 6 Articles** | Pre-written dental content included | Client gets content ready-made — no writing needed |
| **Dark Glassmorphism Theme** | Premium dark UI design | Modern, high-end look — not a generic clinic website |
| **sitemap.xml + robots.txt** | Full SEO configuration files | Complete SEO package — ready for Google indexing from Day 1 |

---

### 2.4 Design Approach

- Professional, clean aesthetic suitable for a healthcare practice
- Color palette and branding aligned with \`[CLINIC_NAME]\`
- Patient-first language — easy to read, easy to navigate
- **Guaranteed to display correctly across all devices — mobile, tablet, and desktop — dynamically responsive**

### 2.5 Content Responsibility

> ⚠️ **The client is responsible for providing all content** required for the website, including:
> - Clinic logo and brand colors
> - Clinic photos (interior, exterior, team, treatment rooms)
> - Doctor bio and qualification details
> - List of all services with descriptions
> - Patient testimonials (if any)
> - Any other text or media to be displayed

We will design and structure the provided content professionally. **Copywriting (writing website text from scratch) is not included** unless separately agreed and quoted.

---

## 3. INVESTMENT

Most agencies charge ₹50,000 – ₹60,000 for a similar website and take 3 to 4 weeks. Our price is \`[DEAL_VALUE_TEXT]\`.

| Component | Amount |
|---|---|
| Complete 12-Page Dental Website | \`[DEAL_VALUE_TEXT]\` |

> ✅ **No hidden charges. No surprises. \`[DEAL_VALUE_TEXT]\` is the final number.**

---

### 3.1 Return on Investment

> A single new patient from your website averages ₹2,000 – ₹5,000 in treatment value. Your website pays for itself with just 5 to 10 new patients — and keeps bringing patients for years after that.

---

### 3.2 Payment Schedule

| Milestone | Amount | When |
|---|---|---|
| 50% Deposit — To Begin Work | \`[DEPOSIT_TEXT]\` | Upon Agreement |
| 50% Balance — Before Final Delivery | \`[BALANCE_TEXT]\` | Before Handover |

> Work begins only after the deposit is received. Final files and access are delivered only after full payment is cleared.

### 3.3 Payment Details

| Method | Details |
|---|---|
| **UPI** | \`[YOUR_UPI]\` |
| **GPay / PhonePe / Paytm** | \`[YOUR_PHONE]\` |
| **Bank Transfer (NEFT/IMPS)** | Details provided on request |

---

## 4. HOSTING & DOMAIN (Free Hosting)

Website hosting and booking forms are completely free. You only pay for the domain name (price varies by availability).

---

## 5. PROJECT TIMELINE

**Timeline: 3 Days Total from Deposit Received**

CRITICAL: You must send ALL content (logo, photos, text) on Day 1 morning.
If content arrives late, timeline extends by that number of days.

| Phase | When | Details |
|---|---|---|
| **Day 1 Morning** | Content Submission | You send logo, photos, text, clinic details |
| **Day 1-2** | Build & Test | We design and build all 12 pages |
| **Day 3 Morning** | Review | You review on staging URL, request changes |
| **Day 3 Afternoon** | Revisions | We apply changes |
| **Day 3 Evening** | Live | Website goes live. You get login details. |

**Example Timeline:**
- Deposit arrives Monday 9 AM
- You send content Monday 10 AM
- Website ready by Wednesday evening

---

## 6. CLIENT PROJECT PORTAL

Once your project begins, you will receive access to your **personal Client Project Portal** — a private online dashboard where you can:

- ✅ View all your project details in one place
- ✅ Track your project status in real time (Discovery → Design → Development → Review → Launched)
- ✅ Ask questions and get instant answers about your project
- ✅ Download your Proposal, Contract, and Invoice anytime

> You will receive your **portal link** on WhatsApp once the deposit is confirmed. Use it to log in at any time.

---

## 7. OUR WORK

We specialize in dental clinic websites. View our portfolio and live demo websites here:

🔗 **Portfolio:** \`[YOUR_PORTFOLIO]\`

> All demo websites shown are built using the same process and quality standard as your project.

---

## 8. WHY CHOOSE US

- **3-day delivery** — most agencies take 3–4 weeks
- **12 pages included** — comprehensive, not a basic 3-page template
- **You own everything** — domain, hosting, files, code — nothing locked with us
- **30-day post-launch support** — bug fixes, content corrections, 24-hour response (4 hours for critical).

---

## 9. NEXT STEPS

1. **Review** this proposal
2. **WhatsApp us** with any questions: \`[YOUR_PHONE]\`
3. **Confirm acceptance** by replying to this WhatsApp message
4. **Transfer** the \`[DEPOSIT_TEXT]\` deposit — and we begin within the hour

---

## 10. CONTACT

| | |
|---|---|
| **Name** | \`[YOUR_NAME]\` |
| **WhatsApp / Phone** | \`[YOUR_PHONE]\` |
| **Email** | \`[YOUR_EMAIL]\` |
| **Portfolio** | \`[YOUR_PORTFOLIO]\` |

---

*This proposal is valid for **7 days** from the date of issue. Pricing and timeline are subject to change after this period.*

---

## ✅ HOW TO ACCEPT THIS PROPOSAL

To accept, simply **reply to this WhatsApp message** with:

> *"I, Dr. \`[CLIENT_FULL_NAME]\` of \`[CLINIC_NAME]\`, accept the proposal dated \`[DATE]\` for \`[DEAL_VALUE_TEXT]\` and agree to the terms stated."*

Your reply serves as your official acceptance. A screenshot will be saved as confirmation on both sides.

---

**Thank you, Dr. \`[CLIENT_LAST_NAME]\`. We look forward to building something great for \`[CLINIC_NAME]\`.**

*\`[YOUR_NAME]\` | \`[YOUR_PHONE]\` | \`[YOUR_EMAIL]\`*
`;

function fillPlaceholders(data: ProposalTemplateData): string {
  const dealText = formatCurrency(data.dealValue);
  const depositText = formatCurrency(data.depositAmount);
  const balanceText = formatCurrency(data.balanceAmount);

  return TEMPLATE.replace(/\[CLINIC_INITIALS\]/g, data.clinicInitials)
    .replace(/\[DATE\]/g, data.date)
    .replace(/\[DATE \+ 7 DAYS\]/g, data.datePlus7)
    .replace(/\[YOUR_NAME\]/g, data.yourName)
    .replace(/\[YOUR_PHONE\]/g, data.yourPhone)
    .replace(/\[YOUR_EMAIL\]/g, data.yourEmail)
    .replace(/\[YOUR_PORTFOLIO\]/g, data.yourPortfolio)
    .replace(/\[YOUR_UPI\]/g, data.yourUpi)
    .replace(/\[CLIENT_FULL_NAME\]/g, data.clientFullName)
    .replace(/\[CLIENT_LAST_NAME\]/g, data.clientLastName)
    .replace(/\[CLINIC_NAME\]/g, data.clinicName)
    .replace(/\[CITY\]/g, data.city)
    .replace(/\[CLIENT_PHONE\]/g, data.clientPhone)
    .replace(/\[DEAL_VALUE_TEXT\]/g, dealText)
    .replace(/\[DEPOSIT_TEXT\]/g, depositText)
    .replace(/\[BALANCE_TEXT\]/g, balanceText);
}

export const generateProposalText = (data: ProposalTemplateData): string => {
  return fillPlaceholders(data);
};

export const generateProposalPDF = (data: ProposalTemplateData): jsPDF => {
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // CONFIGURATION & SETUP
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210; // A4 width
  const H = 297; // A4 height
  const MARGIN_LEFT = 12;
  const MARGIN_RIGHT = 12;
  const CONTENT_WIDTH = W - MARGIN_LEFT - MARGIN_RIGHT; // 186mm
  const PAGE_BOTTOM = 270;
  const FOOTER_HEIGHT = 14;

  // Color palette with proper typing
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

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // UTILITY FUNCTIONS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  function setColor(color: ColorTuple): void {
    doc.setFillColor(color[0], color[1], color[2]);
  }

  function setTextColor(color: ColorTuple): void {
    doc.setTextColor(color[0], color[1], color[2]);
  }

  function checkPage(requiredSpace: number = 15): void {
    if (y + requiredSpace > PAGE_BOTTOM) {
      // Add footer
      setColor(C.primary);
      doc.rect(0, PAGE_BOTTOM + 4, W, FOOTER_HEIGHT, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      setTextColor(C.white);
      doc.text(
        `Page ${page}  |  This proposal is valid for 7 days from the date of issue.`,
        W / 2,
        PAGE_BOTTOM + 11,
        { align: 'center' }
      );

      // Add new page
      doc.addPage();
      page++;
      y = 15;
    }
  }

  function addHeading(
    text: string,
    level: 'h1' | 'h2' | 'h3' = 'h2',
    spacing: number = 10
  ): void {
    const sizes = { h1: 26, h2: 12, h3: 9 };
    const fontSize = sizes[level];

    checkPage(fontSize + spacing);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fontSize);
    setTextColor(C.primary);
    doc.text(text, MARGIN_LEFT, y);

    y += fontSize * 0.3 + spacing;
  }

  function addText(text: string, fontSize: number = 8, spacing: number = 5): void {
    checkPage(fontSize + spacing);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    setTextColor(C.dark);

    const lines = doc.splitTextToSize(text, CONTENT_WIDTH);
    doc.text(lines, MARGIN_LEFT, y);

    y += lines.length * (fontSize * 0.35) + spacing;
  }

  function addBulletList(items: string[], fontSize: number = 8): void {
    items.forEach((item) => {
      checkPage(fontSize + 3);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(fontSize);
      setTextColor(C.dark);

      const lines = doc.splitTextToSize(item, CONTENT_WIDTH - 5);
      doc.text('\u2022', MARGIN_LEFT + 3, y);
      doc.text(lines, MARGIN_LEFT + 8, y);

      y += Math.max(1, lines.length) * (fontSize * 0.35) + 3;
    });

    y += 2;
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

    y += totalHeight + 8;
  }

  function addTable(
    head: string[],
    body: (string | number)[][],
    columnWidths: number[] | null = null
  ): void {
    checkPage(body.length * 5 + 15);

    const tableData = {
      head: [head],
      body: body.map((row) =>
        row.map((cell) => (typeof cell === 'number' ? cell.toString() : cell))
      ),
    };

    const columnStyles: { [key: number]: object } = {};
    if (columnWidths) {
      columnWidths.forEach((width, i) => {
        columnStyles[i] = { cellWidth: width };
      });
    }

    autoTable(doc, {
      startY: y,
      ...tableData,
      theme: 'grid',
      tableWidth: CONTENT_WIDTH,
      margin: { left: MARGIN_LEFT, right: MARGIN_RIGHT },
      styles: {
        fontSize: 8,
        cellPadding: 3,
        overflow: 'linebreak',
        halign: 'left',
        valign: 'middle',
      },
      headStyles: {
        fillColor: C.primary,
        textColor: C.white,
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: {
        fillColor: C.surface,
        textColor: C.dark,
      },
      columnStyles: columnStyles,
      tableLineColor: [220, 220, 220],
      tableLineWidth: 0.1,
    });

    const finalY = (doc as any).lastAutoTable?.finalY || y + 20;
    y = finalY + 8;
  }

  function addSpacer(height: number = 5): void {
    y += height;
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // PAGE 1: HEADER & INTRODUCTION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // Top bar
  setColor(C.primaryDark);
  doc.rect(0, 0, W, 3, 'F');

  // Header background
  setColor(C.primary);
  doc.rect(0, 3, W, 42, 'F');

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  setTextColor(C.white);
  doc.text('WEBSITE DESIGN PROPOSAL', W / 2, 22, { align: 'center' });

  // Subtitle
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Proposal No.: ${data.clinicInitials}-001    |    Date: ${data.date}    |    Valid Until: ${data.datePlus7}`,
    W / 2,
    34,
    { align: 'center' }
  );

  // Footer text
  doc.setFontSize(8);
  doc.text(
    `Prepared by: ${data.yourName}  |  ${data.yourPhone}  |  ${data.yourEmail}`,
    W / 2,
    40,
    { align: 'center' }
  );

  y = 52;

  // Client info box
  checkPage(28);
  setColor(C.surface);
  doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH, 28, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setTextColor(C.primary);
  doc.text('PREPARED FOR', MARGIN_LEFT + 8, y + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setTextColor(C.dark);
  const clientName = data.clientFullName ? `Dr. ${data.clientFullName}` : data.clinicName;
  doc.text(clientName, MARGIN_LEFT + 8, y + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setTextColor(C.dark);
  doc.text(
    `${data.clinicName}  |  ${data.city}, Tamil Nadu  |  ${data.clientPhone}`,
    MARGIN_LEFT + 8,
    y + 22
  );

  // Right side - prepared by
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setTextColor(C.primary);
  doc.text('PREPARED BY', MARGIN_LEFT + 115, y + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setTextColor(C.dark);
  doc.text(data.yourName, MARGIN_LEFT + 115, y + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setTextColor(C.dark);
  doc.text(
    `${data.yourPhone}  |  ${data.yourEmail}`,
    MARGIN_LEFT + 115,
    y + 22
  );

  y = 90;

  // Dear Doctor letter
  checkPage(25);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setTextColor(C.dark);
  const letterText = `Dear Dr. ${data.clientLastName},\nRight now, patients in your city are searching Google for "best dentist near me" \u2014 and choosing the clinic that shows up with a professional website. This proposal is about making sure that clinic is yours.\n\nWe will build you a complete, professional 12-page dental clinic website \u2014 delivered in 3 days, for less than the cost of a single crown procedure. Everything is included. No surprises.`;
  const letterLines = doc.splitTextToSize(letterText, CONTENT_WIDTH);
  letterLines.forEach((line: string, i: number) => {
    doc.text(line, MARGIN_LEFT, y + i * 6);
  });
  y += letterLines.length * 6 + 8;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 1: PROJECT OVERVIEW
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('1. PROJECT OVERVIEW');

  addTable(
    ['Field', 'Details'],
    [
      ['Project Type', 'Professional Dental Clinic Website'],
      ['Client', data.clinicName],
      ['Website Language', 'English'],
      ['Total Pages', '12 Pages'],
      ['Delivery Time', '3 Days from Deposit'],
      ['Goal', 'Attract new patients, build trust, enable online inquiries'],
    ],
    [60, 126]
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 2: SCOPE OF WORK
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('2. SCOPE OF WORK');

  addHeading('2.1 Pages We Will Build (12 Pages)', 'h3');

  addTable(
    ['Page', 'Route', 'Description'],
    [
      ['Home', '/', 'Hero, services overview, trust indicators, CTA'],
      ['About', '/about', 'Doctor profile, clinic story, credentials'],
      ['Services', '/services', 'Full list of all treatments offered'],
      ['Service Detail', '/services/:slug', 'Individual page for each treatment'],
      ['Team', '/team', 'Doctors and staff profiles'],
      ['Blog', '/blog', 'Articles and health tips listing'],
      ['Blog Post', '/blog/:slug', 'Individual blog article pages'],
      ['Book Appointment', '/book-appointment', 'WhatsApp or form-based booking'],
      ['Testimonials', '/testimonials', 'Patient reviews and success stories'],
      ['Privacy Policy', '/legal-pages/privacy-policy', 'Legal privacy page'],
      ['Terms & Conditions', '/legal-pages/terms-conditions', 'Legal terms page'],
      ['404 Page', '*', 'Custom page not found screen'],
    ],
    [40, 45, 101]
  );

  addText(
    'All 12 pages are included in the quoted price. Any additional pages beyond this scope will be quoted separately.',
    8,
    8
  );

  // Technical Inclusions
  addHeading('2.2 Technical Inclusions', 'h3');
  addBulletList([
    'Mobile-responsive design — works perfectly on phones, tablets, and desktops',
    'SEO-optimized page titles, meta descriptions, and headings',
    'Fast page loading — optimized images and clean code',
    'SSL-ready — secure website (padlock shown in browser)',
    'Facebook and Instagram social media icon links integrated',
    'WhatsApp click-to-chat button on all pages',
    'Google Maps integrated on the Book Appointment page',
    '2 revision rounds included — additional rounds at Rs. 500 each',
  ]);

  addSpacer(4);
  // Premium Features
  addHeading('2.3 Premium Features Included', 'h3');
  addTable(
    ['Feature', 'Details', 'Value'],
    [
      ['AI Discovery Meta Tags', 'Embedded in website header', 'ChatGPT/Claude recommend'],
      ['JSON-LD Schema.org', 'Structured data markup', 'Google rich results'],
      ['Before/After Slider', 'Interactive gallery', 'Visual sales tool'],
      ['Framer Motion', 'Page transitions & reveals', 'Premium feel'],
      ['Blog with 6 Articles', 'Pre-written content', 'Ready-made content'],
      ['Dark Glassmorphism', 'Premium dark UI design', 'Modern, high-end look'],
      ['sitemap.xml + robots.txt', 'SEO configuration', 'Day 1 indexing ready'],
    ],
    [35, 55, 96]
  );

  // Design Approach
  addHeading('2.4 Design Approach', 'h3');
  addBulletList([
    'Professional, clean aesthetic suitable for a healthcare practice',
    `Color palette and branding aligned with ${data.clinicName}`,
    'Patient-first language — easy to read, easy to navigate',
    'Guaranteed to display correctly across all devices',
  ]);

  // Content Responsibility
  addHeading('2.5 Content Responsibility', 'h3', 4);
  addBox(
    [
      'The client is responsible for providing all content:',
      '\u2022 Clinic logo and brand colors',
      '\u2022 Clinic photos (interior, exterior, team)',
      '\u2022 Doctor bio and qualification details',
      '\u2022 List of all services with descriptions',
      '\u2022 Patient testimonials (if any)',
    ],
    C.light,
    6
  );

  addText(
    'We will design and structure the provided content professionally. Copywriting is not included unless separately agreed and quoted.',
    8,
    10
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 3: INVESTMENT
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('3. INVESTMENT');

  const depositText = formatCurrency(data.depositAmount);
  const balanceText = formatCurrency(data.balanceAmount);
  const depositPlain = `Rs. ${data.depositAmount.toLocaleString('en-IN')}`;
  const balancePlain = `Rs. ${data.balanceAmount.toLocaleString('en-IN')}`;

  addText(
    `Most agencies charge Rs. 50,000 \u2013 Rs. 60,000 for a similar website and take 3 to 4 weeks. Our price is Rs. ${data.dealValue.toLocaleString(
      'en-IN'
    )}.`,
    8,
    4
  );

  y -= 14;
  addBox(
    [`No hidden charges. No surprises. Final Rs. ${data.dealValue.toLocaleString('en-IN')}.`],
    [220, 252, 231],
    2,
    11,
    'center'
  );

  // ROI section
  addBox(
    [
      `A single new patient from your website averages Rs. 2,000 - Rs. 5,000 in treatment value.`,
      `Your website pays for itself with just 5 to 10 new patients - and keeps bringing patients for years after that.`,
    ],
    C.light,
    6,
    9,
    'center'
  );

  // Payment Schedule
  addHeading('3.2 Payment Schedule', 'h3');
  addTable(
    ['Milestone', 'Amount', 'When'],
    [
      ['50% Deposit \u2014 To Begin Work', depositPlain, 'Upon Agreement'],
      ['50% Balance \u2014 Before Final Delivery', balancePlain, 'Before Handover'],
    ],
    [78, 50, 58]
  );

  addText(
    'Work begins only after the deposit is received. Final files and access are delivered only after full payment is cleared.',
    7,
    8
  );

  // Payment Details
  addHeading('3.3 Payment Details', 'h3');
  addTable(
    ['Method', 'Details'],
    [
      ['UPI', data.yourUpi],
      ['GPay / PhonePe / Paytm', '7845469195'],
      ['Bank Transfer (NEFT/IMPS)', 'Details provided on request'],
    ],
    [60, 126]
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 4: HOSTING & DOMAIN
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('4. HOSTING & DOMAIN (Free Hosting)');

  addText('Website hosting and booking forms are completely free. You only pay for the domain name (price varies by availability).', 8, 6);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 5: PROJECT TIMELINE
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('5. PROJECT TIMELINE');

  checkPage(12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setTextColor(C.dark);
  doc.text('Timeline: 3 Days Total from Deposit Received', MARGIN_LEFT, y);
  y += 8;

  addBox(
    ['CRITICAL: You must send ALL content (logo, photos, text) on Day 1 morning. If content arrives late, timeline extends by that number of days.'],
    [255, 247, 237],
    4,
    8,
    'center'
  );

  addTable(
    ['Phase', 'When', 'Details'],
    [
      ['Day 1 Morning', 'Content Submission', 'You send logo, photos, text, clinic details'],
      ['Day 1-2', 'Build & Test', 'We design and build all 12 pages'],
      ['Day 3 Morning', 'Review', 'You review on staging URL, request changes'],
      ['Day 3 Afternoon', 'Revisions', 'We apply changes'],
      ['Day 3 Evening', 'Live', 'Website goes live. You get login details.'],
    ],
    [40, 45, 101]
  );

  addBox(
    ['Example Timeline: Deposit arrives Monday 9 AM. You send content Monday 10 AM. Website ready by Wednesday evening.'],
    C.light,
    4,
    8,
    'center'
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 6: CLIENT PROJECT PORTAL
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('6. CLIENT PROJECT PORTAL');

  addText('Once your project begins, you will receive access to your personal Client Project Portal:', 8, 6);

  checkPage(18);
  const portalItems = [
    '> View all your project details in one place',
    '> Track your project status in real time (Discovery -> Design -> Development -> Review -> Launched)',
    '> Ask questions and get instant answers about your project',
    '> Download your Proposal, Contract, and Invoice anytime',
  ];
  portalItems.forEach((item) => {
    checkPage(4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setTextColor(C.dark);
    doc.text(item, MARGIN_LEFT + 3, y);
    y += 6;
  });
  y += 4;

  addBox(
    ['You will receive your portal link on WhatsApp once the deposit is confirmed.'],
    C.light,
    5,
    8,
    'center'
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 7: OUR WORK
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('7. OUR WORK');

  addText('We specialize in dental clinic websites. View our portfolio and live demo websites here:', 8, 4);

  addBox(
    [`Portfolio: ${data.yourPortfolio}`],
    C.light,
    2,
    8,
    'center'
  );

  addText(
    'All demo websites shown are built using the same process and quality standard as your project.',
    8,
    10
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 8: WHY CHOOSE US
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('8. WHY CHOOSE US');

  addBulletList([
    '3-day delivery \u2014 most agencies take 3\u20134 weeks',
    '12 pages included \u2014 comprehensive, not a basic 3-page website',
    'You own everything \u2014 domain, hosting, files, code \u2014 nothing locked with us',
    'You\u2019re never on your own \u2014 30-day post-launch support: bug fixes, content corrections, 24-hour response (4 hours for critical).',
  ]);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 9: NEXT STEPS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addSpacer(6);
  addHeading('9. NEXT STEPS', 'h2', 5);

  addBulletList([
    'Review this proposal carefully',
    'WhatsApp us with any questions you have',
    'Confirm acceptance by replying to this message',
    'Transfer the 50% deposit and we begin within the hour',
  ]);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 10: CONTACT
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addSpacer(6);
  addHeading('10. CONTACT', 'h2', 4);

  checkPage(30);
  setColor(C.surface);
  doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH, 28, 3, 3, 'F');

  const contactData: [string, string][] = [
    ['Name', data.yourName],
    ['WhatsApp / Phone', data.yourPhone],
    ['Email', data.yourEmail],
    ['Portfolio', data.yourPortfolio],
  ];

  let contactY = y + 5;
  contactData.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setTextColor(C.primary);
    doc.text(`${label}:`, MARGIN_LEFT + 5, contactY);

    doc.setFont('helvetica', 'normal');
    setTextColor(C.dark);
    const valLines = doc.splitTextToSize(value, CONTENT_WIDTH - 30);
    doc.text(valLines, MARGIN_LEFT + 40, contactY);

    contactY += 6;
  });

  y += 36;

  // Validity note
  addText('This proposal is valid for 7 days from the date of issue. Pricing and timeline are subject to change after this period.', 7, 8);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION: HOW TO ACCEPT
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('HOW TO ACCEPT THIS PROPOSAL', 'h2', 4);

  addText('To accept, simply reply to this WhatsApp message with:', 8, 6);

  const acceptMsg = `Hi, I am Dr. ${data.clientFullName} of ${data.clinicName}. I accept the proposal dated ${data.date} for Rs. ${data.dealValue.toLocaleString('en-IN')} and agree to the terms stated.`;
  addBox(
    [`"${acceptMsg}"`],
    [255, 247, 237],
    6,
    8,
    'center'
  );

  addText(
    'Your reply serves as your official acceptance. A screenshot will be saved as confirmation on both sides.',
    7.5,
    12
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // FINAL THANK YOU
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  checkPage(20);
  setColor(C.primary);
  doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH, 18, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setTextColor(C.white);
  const thankYouText = `Thank you, Dr. ${data.clientLastName}. We look forward to building something great for ${data.clinicName}.`;
  doc.text(thankYouText, W / 2, y + 7, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `${data.yourName}  |  ${data.yourPhone}  |  ${data.yourEmail}`,
    W / 2,
    y + 14,
    { align: 'center' }
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // FINAL FOOTER
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  setColor(C.primary);
  doc.rect(0, H - FOOTER_HEIGHT, W, FOOTER_HEIGHT, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  setTextColor(C.white);
  doc.text(
    `Page ${page}  |  This proposal is valid for 7 days from the date of issue.`,
    W / 2,
    H - 3,
    { align: 'center' }
  );

  return doc;
};
