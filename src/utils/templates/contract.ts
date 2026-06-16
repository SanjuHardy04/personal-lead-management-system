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

function getInitials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 4);
}

export interface ContractTemplateData {
  agreementNumber: string;
  date: string;
  yourName: string;
  yourPhone: string;
  yourEmail: string;
  yourAddress: string;
  clientFullName: string;
  clinicName: string;
  clinicAddress: string;
  city: string;
  clientPhone: string;
  clientEmail: string;
  websitePrice: number;
  totalPrice: number;
  depositAmount: number;
  balanceAmount: number;
  revisionRounds: number;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const fillContractTemplate = (lead: Lead): ContractTemplateData => {
  let settings = { name: '', niche: '', googleMeetLink: '', revisionRoundsFree: 2, upiId: '' };
  try {
    const owner = useSettingsStore.getState().owner;
    if (owner) {
      settings = { ...settings, ...owner };
    }
  } catch (e) {
    console.warn('Settings not loaded, using defaults for contract');
  }
  const now = new Date();
  const websitePrice = lead.dealValue || 20000;
  const totalPrice = websitePrice;
  const depositAmount = Math.round(totalPrice * 0.5);
  const balanceAmount = totalPrice - depositAmount;
  const clinicName = (lead.clinicName || 'Your Clinic').trim();
  const doctorName = (lead.doctorName || '').trim();

  return {
    agreementNumber: `${getInitials(clinicName)}-001`,
    date: formatDate(now),
    yourName: settings.name || 'Sanju',
    yourPhone: BOSS_PHONE,
    yourEmail: BOSS_EMAIL,
    yourAddress: 'Kanniyakumari, Tamil Nadu, India',
    clientFullName: doctorName || 'Doctor',
    clinicName: clinicName,
    clinicAddress: '',
    city: (lead.city || '').trim(),
    clientPhone: (lead.phone || '').trim(),
    clientEmail: '',
    websitePrice,
    totalPrice,
    depositAmount,
    balanceAmount,
    revisionRounds: settings.revisionRoundsFree || 2,
  };
};

export const generateContractText = (data: ContractTemplateData): string => {
  const totalText = `Rs. ${data.totalPrice.toLocaleString('en-IN')}`;
  const websiteText = `Rs. ${data.websitePrice.toLocaleString('en-IN')}`;
  const depositText = `Rs. ${data.depositAmount.toLocaleString('en-IN')}`;
  const balanceText = `Rs. ${data.balanceAmount.toLocaleString('en-IN')}`;

  return `
SERVICE AGREEMENT CONTRACT

---

**Agreement Number:** ${data.agreementNumber}
**Date:** ${data.date}

---

## PARTIES

### SERVICE PROVIDER (You)

| | |
|---|---|
| **Name** | ${data.yourName} |
| **Freelancer** | ${data.yourName} |
| **Address** | Kanniyakumari, Tamil Nadu, India |
| **Phone** | ${data.yourPhone} |
| **Email** | ${data.yourEmail} |

### CLIENT

| | |
|---|---|
| **Name** | Dr. ${data.clientFullName} |
| **Clinic Name** | ${data.clinicName} |
| **Address** | ${data.clinicAddress}, ${data.city}, India |
| **Phone** | ${data.clientPhone} |
| **Email** | ${data.clientEmail} |

---

## 1. WHAT YOU'RE BUILDING

You will design and build a professional dental clinic website with:

- **12 pages:** Home, About, Services, Service Detail, Team, Blog, Blog Post, Book Appointment, Testimonials, Privacy Policy, Terms & Conditions, 404 page
- **Mobile-responsive** on iPhone, Android, iPad, and desktop (Chrome, Firefox, Safari, Edge)
- **SEO optimization** with AI-powered discovery tags (titles, meta descriptions, sitemap, robots.txt, schema markup)
- **Blog section** with 6 pre-written articles
- **WhatsApp button** on all pages
- **Before/After slider** for dental gallery
- **Animations** and smooth page transitions
- **SSL-ready setup**
- **2 rounds of revisions** (free)
- **30 days of free post-launch support**
- Written instructions (PDF guide) on how to update the website

### Scope Definition

**What's included:** The 12 pages listed above, 2 revision rounds, design approval, staging review

**What costs extra (quoted separately):**
- New pages beyond 12
- New features (booking system, payment gateway, calendars)
- Complete redesigns after approval
- New integrations or plugins

---

## 2. PAYMENT

**Total Cost:** ${totalText}
- Website: ${websiteText}

**Payment Schedule:**

| Stage | Amount | When |
|---|---|---|
| Deposit | ${depositText} | Before work starts |
| Balance | ${balanceText} | When website is ready |

**Payment methods:** UPI, GPay, PhonePe, Paytm, or Bank Transfer only

**Important:** Work does not start until deposit is confirmed. Final files are not delivered until balance is paid.

---

## 3. TIMELINE

**Website ready in 3 days** from the date deposit is received.

**Day 1:** You send all content (logo, images, text, clinic details)
**Day 2-3:** Website is built and tested
**Day 3:** Website ready for review on staging URL

If you delay providing content by 24+ hours, the timeline extends by that many days.

---

## 4. REVISIONS & CHANGES

**${data.revisionRounds} rounds of revisions are free.**

**What counts as a revision:**
- Text changes or corrections
- Color adjustments
- Image or logo swaps
- Reordering sections
- Font changes

**What does NOT count (costs extra):**
- New pages
- New features (booking, payments, etc.)
- Complete redesigns
- New integrations

**How to request revisions:** Send one consolidated list via WhatsApp (all changes together, not scattered messages)

**Extra revisions:** Rs. 500 per round after the ${data.revisionRounds} free ones

---

## 5. APPROVAL PROCESS

Website will be reviewed on **staging URL** (test link) before going live.

Once you approve via WhatsApp message, that stage is locked in.

If you request changes after approval: Rs. 500 per revision round

**Auto-approval:** If you don't reply in 24 hours, we send a reminder. If no reply after 48 hours total, website is considered approved.

---

## 6. OWNERSHIP

After you pay in full: You own the website, all files, all code, everything.

Before full payment: The website remains the property of the Service Provider.

Service Provider can use finished website in portfolio (unless you say no).

---

## 7. COMMUNICATION

WhatsApp messages between our registered phone numbers count as official written communication for this agreement.

Approvals, change requests, and decisions via WhatsApp are legally binding.

Both parties will keep screenshots as proof.

---

## 8. CANCELLATION

**If you cancel:**
- Rs. ${data.depositAmount.toLocaleString('en-IN')} deposit is non-refundable once work begins
- Completed work is billed at Rs. 500/hour
- Your deposit credits toward this balance
- You get all files completed so far

**If I cancel:**
- 100% refund of your deposit within 7 days
- You get all completed work for free

---

## 9. POST-LAUNCH SUPPORT (30 Days Free)

**Included:**
- Bug fixes (broken links, forms not working, layout issues)
- Content corrections (text, phone number, image changes)
- Response time: 24 hours for normal issues, 4 hours for critical (website down)

**Not included:**
- New features or pages
- Design changes
- Hosting problems (contact your hosting company)
- Email delivery issues (contact email provider)
- Domain issues (contact your registrar)

**After 30 days:** Ongoing support at Rs. 500/hour

---

## 10. TRAINING & HANDOVER

You receive:
- Written instructions (PDF guide)

Additional training beyond the guide: Rs. 150/hour

---

## 11. HOSTING & DOMAIN (Advisory)

**Not included in this contract.** You purchase separately.

- Domain Name: Price varies by domain availability — confirm exact price with registrar before purchase.
- Website Hosting (Cloudflare Pages): Completely free, unlimited monthly visitors.
- Booking Backend (Formspree): Completely free for up to 50 patient appointments monthly.

**You're responsible for:**
- Paying for domain registration
- Renewing domain every year
- Confirming domain price with registrar before purchase

---

## 12. BROWSER & DEVICE COMPATIBILITY

Website is tested and guaranteed to work on:
- ✅ iPhone with iOS Safari 14+
- ✅ Android phones with Chrome 88+
- ✅ iPad 9th generation+
- ✅ Desktop: Chrome 88+, Firefox 87+, Safari 14+, Edge 88+

**Not supported:** Internet Explorer, very old phones, devices below 320px width

If new browser versions break something after delivery: Will be charged at Rs. 500/hour to fix

---

## 13. WHAT I'M RESPONSIBLE FOR

✅ Building the website as specified
✅ Testing across listed browsers
✅ Delivering working files
✅ 30 days of bug fixes

---

## 14. WHAT I'M NOT RESPONSIBLE FOR

❌ Hosting or server problems
❌ Email delivery issues
❌ Domain or registrar issues
❌ Hackers if you use weak passwords
❌ Website breaks after you modify it
❌ Google rankings (SEO is ongoing)
❌ Third-party service failures (maps, payments, etc.)
❌ Changes made by you or others after handover

---

## 15. ACCEPTANCE

You accept this agreement by:

**Option 1:** Replying via WhatsApp: *"I accept the Service Agreement dated ${data.date} for ${totalText} and agree to all terms"*

**Option 2:** Sending the deposit payment (payment = automatic acceptance)

Screenshot saved on both sides as proof.

---

**Agreement Number:** ${data.agreementNumber} | **Date:** ${data.date}

*${data.yourName} | ${data.yourPhone} | ${data.yourEmail}*
`;
};

export const generateContractPDF = (data: ContractTemplateData): jsPDF => {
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

  const totalText = `Rs. ${data.totalPrice.toLocaleString('en-IN')}`;
  const websiteText = `Rs. ${data.websitePrice.toLocaleString('en-IN')}`;
  const depositText = `Rs. ${data.depositAmount.toLocaleString('en-IN')}`;
  const balanceText = `Rs. ${data.balanceAmount.toLocaleString('en-IN')}`;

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
        `Page ${page}  |  Contract ${data.agreementNumber}`,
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

  function addSubheading(text: string, spacing: number = 5): void {
    checkPage(10 + spacing);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    setTextColor(C.dark);
    doc.text(text, MARGIN_LEFT, y);
    y += 9 * 0.3 + spacing;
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

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // HEADER
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  setColor(C.primaryDark);
  doc.rect(0, 0, W, 3, 'F');
  setColor(C.primary);
  doc.rect(0, 3, W, 35, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  setTextColor(C.white);
  doc.text('SERVICE AGREEMENT', W / 2, 18, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Contract Date: ${data.date}`, W / 2, 28, { align: 'center' });

  y = 45;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // PARTIES
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('PARTIES', 6);

  // Service Provider box
  checkPage(48);
  setColor(C.surface);
  doc.roundedRect(MARGIN_LEFT, y, CONTENT_WIDTH / 2 - 6, 42, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  setTextColor(C.primary);
  doc.text('SERVICE PROVIDER (You)', MARGIN_LEFT + 6, y + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setTextColor(C.dark);
  doc.text(data.yourName, MARGIN_LEFT + 6, y + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  setTextColor(C.dark);
  doc.text(data.yourPhone, MARGIN_LEFT + 6, y + 20);
  doc.text(data.yourEmail, MARGIN_LEFT + 6, y + 25);
  doc.text(data.yourAddress, MARGIN_LEFT + 6, y + 30);

  // Client box
  setColor(C.light);
  doc.roundedRect(MARGIN_LEFT + CONTENT_WIDTH / 2 + 6, y, CONTENT_WIDTH / 2 - 6, 42, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  setTextColor(C.green);
  doc.text('CLIENT (Doctor)', MARGIN_LEFT + CONTENT_WIDTH / 2 + 12, y + 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setTextColor(C.dark);
  const clientName = data.clientFullName ? `Dr. ${data.clientFullName}` : data.clinicName;
  doc.text(clientName, MARGIN_LEFT + CONTENT_WIDTH / 2 + 12, y + 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  setTextColor(C.dark);
  doc.text(data.clinicName, MARGIN_LEFT + CONTENT_WIDTH / 2 + 12, y + 20);
  if (data.city) doc.text(data.city, MARGIN_LEFT + CONTENT_WIDTH / 2 + 12, y + 25);
  doc.text(data.clientPhone, MARGIN_LEFT + CONTENT_WIDTH / 2 + 12, y + 30);
  if (data.clientEmail) doc.text(data.clientEmail, MARGIN_LEFT + CONTENT_WIDTH / 2 + 12, y + 35);

  y += 48;

  addText(`Agreement Number: ${data.agreementNumber}  |  Date: ${data.date}`, 7, 8);

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 1: WHAT YOU'RE BUILDING
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading("1. WHAT YOU'RE BUILDING");

  addText('You will design and build a professional dental clinic website with:', 8, 4);

  const features = [
    '12 pages: Home, About, Services, Service Detail, Team, Blog, Blog Post, Book Appointment, Testimonials, Privacy Policy, Terms & Conditions, 404 page',
    'Mobile-responsive on iPhone, Android, iPad, and desktop',
    'SEO optimization with AI-powered discovery tags (titles, meta descriptions, sitemap, robots.txt, schema markup)',
    'Blog section with 6 pre-written articles',
    'WhatsApp button on all pages',
    'Before/After slider for dental gallery',
    'Animations and smooth page transitions',
    'SSL-ready setup',
    '2 rounds of revisions (free)',
    '30 days of free post-launch support',
    'Written instructions (PDF guide) on how to update the website',
  ];
  features.forEach((f) => addBulletItem(f, 0, 7.5));
  y += 2;

  addSubheading('Scope Definition');
  addBox(
    ["What's included: The 12 pages listed above, 2 revision rounds, design approval, staging review"],
    C.surface,
    4,
    7.5,
    'center'
  );

  addText('What costs extra (quoted separately):', 8, 3);
  const extraItems = [
    'New pages beyond 12',
    'New features (booking system, payment gateway, calendars)',
    'Complete redesigns after approval',
    'New integrations or plugins',
  ];
  extraItems.forEach((item) => addBulletItem(item, 0, 7.5));
  y += 3;

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 2: PAYMENT
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('2. PAYMENT');

  addText(`Total Cost: ${totalText}`, 9, 3);
  addBulletItem(`Website: ${websiteText}`, 0, 7.5);
  y += 2;

  addSubheading('Payment Schedule');
  addText(`Deposit: ${depositText} — Before work starts`, 8, 3);
  addText(`Balance: ${balanceText} — When website is ready`, 8, 3);
  y += 2;

  addText('Payment methods: UPI, GPay, PhonePe, Paytm, or Bank Transfer only', 7.5, 3);
  y += 1;
  addBox(
    ['Important: Work does not start until deposit is confirmed. Final files are not delivered until balance is paid.'],
    [255, 247, 237],
    4,
    7.5,
    'center'
  );

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 3: TIMELINE
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('3. TIMELINE');

  addText('Website ready in 3 days from the date deposit is received.', 8, 3);
  addBulletItem('Day 1: You send all content (logo, images, text, clinic details)', 0, 7.5);
  addBulletItem('Day 2-3: Website is built and tested', 0, 7.5);
  addBulletItem('Day 3: Website ready for review on staging URL', 0, 7.5);
  y += 2;

  addText('If you delay providing content by 24+ hours, the timeline extends by that many days.', 7.5, 4);

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 4: REVISIONS & CHANGES
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('4. REVISIONS & CHANGES');

  addText(`${data.revisionRounds} rounds of revisions are free.`, 8, 4);

  addSubheading('What counts as a revision:');
  const revisionItems = [
    'Text changes or corrections',
    'Color adjustments',
    'Image or logo swaps',
    'Reordering sections',
    'Font changes',
  ];
  revisionItems.forEach((item) => addBulletItem(item, 0, 7.5));
  y += 2;

  addSubheading('What does NOT count (costs extra):');
  const notRevisionItems = [
    'New pages',
    'New features (booking, payments, etc.)',
    'Complete redesigns',
    'New integrations',
  ];
  notRevisionItems.forEach((item) => addBulletItem(item, 0, 7.5));
  y += 2;

  addText('How to request revisions: Send one consolidated list via WhatsApp (all changes together, not scattered messages)', 7.5, 3);
  addText(`Extra revisions: Rs. 500 per round after the ${data.revisionRounds} free ones`, 7.5, 4);

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 5: APPROVAL PROCESS
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('5. APPROVAL PROCESS');

  addText('Website will be reviewed on staging URL (test link) before going live.', 8, 3);
  addText('Once you approve via WhatsApp message, that stage is locked in.', 8, 3);
  addText('If you request changes after approval: Rs. 500 per revision round', 8, 3);

  addBox(
    ['Auto-approval: If you don\'t reply in 24 hours, we send a reminder. If no reply after 48 hours total, website is considered approved.'],
    C.light,
    4,
    7.5,
    'center'
  );

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 6: OWNERSHIP
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('6. OWNERSHIP');

  addText('After you pay in full: You own the website, all files, all code, everything.', 8, 3);
  addText('Before full payment: The website remains the property of the Service Provider.', 8, 3);
  addText('Service Provider can use finished website in portfolio (unless you say no).', 8, 4);

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 7: COMMUNICATION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('7. COMMUNICATION');

  addText('WhatsApp messages between our registered phone numbers count as official written communication for this agreement.', 8, 3);
  addText('Approvals, change requests, and decisions via WhatsApp are legally binding.', 8, 3);
  addText('Both parties will keep screenshots as proof.', 8, 4);

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 8: CANCELLATION
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('8. CANCELLATION');

  addSubheading('If you cancel:');
  addBulletItem(`Rs. ${data.depositAmount.toLocaleString('en-IN')} deposit is non-refundable once work begins`, 0, 7.5);
  addBulletItem('Completed work is billed at Rs. 500/hour', 0, 7.5);
  addBulletItem('Your deposit credits toward this balance', 0, 7.5);
  addBulletItem('You get all files completed so far', 0, 7.5);
  y += 2;

  addSubheading('If I cancel:');
  addBulletItem('100% refund of your deposit within 7 days', 0, 7.5);
  addBulletItem('You get all completed work for free', 0, 7.5);
  y += 3;

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 9: POST-LAUNCH SUPPORT
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('9. POST-LAUNCH SUPPORT (30 Days Free)');

  addSubheading('Included:');
  addBulletItem('Bug fixes (broken links, forms not working, layout issues)', 0, 7.5);
  addBulletItem('Content corrections (text, phone number, image changes)', 0, 7.5);
  addBulletItem('Response time: 24 hours for normal issues, 4 hours for critical (website down)', 0, 7.5);
  y += 2;

  addSubheading('Not included:');
  addBulletItem('New features or pages', 0, 7.5);
  addBulletItem('Design changes', 0, 7.5);
  addBulletItem('Hosting problems (contact your hosting company)', 0, 7.5);
  addBulletItem('Email delivery issues (contact email provider)', 0, 7.5);
  addBulletItem('Domain issues (contact your registrar)', 0, 7.5);
  y += 2;

  addText('After 30 days: Ongoing support at Rs. 500/hour', 8, 4);

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 10: TRAINING & HANDOVER
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('10. TRAINING & HANDOVER');

  addText('You receive:', 8, 3);
  addBulletItem('Written instructions (PDF guide)', 0, 7.5);
  y += 2;

  addText('Additional training beyond the guide: Rs. 150/hour', 8, 4);

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 11: HOSTING & DOMAIN
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('11. HOSTING & DOMAIN (Advisory)');

  addText('Not included in this contract. You purchase separately.', 8, 3);

  addBulletItem('Domain Name: Price varies by domain availability \u2014 confirm exact price with registrar before purchase.', 0, 7.5);
  addBulletItem('Website Hosting (Cloudflare Pages): Completely free, unlimited monthly visitors.', 0, 7.5);
  addBulletItem('Booking Backend (Formspree): Completely free for up to 50 patient appointments monthly.', 0, 7.5);
  y += 2;

  addSubheading('You\'re responsible for:');
  addBulletItem('Paying for domain registration', 0, 7.5);
  addBulletItem('Renewing domain every year', 0, 7.5);
  addBulletItem('Confirming domain price with registrar before purchase', 0, 7.5);
  y += 2;

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 12: BROWSER & DEVICE COMPATIBILITY
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('12. BROWSER & DEVICE COMPATIBILITY');

  addText('Website is tested and guaranteed to work on:', 8, 3);
  addBulletItem('iPhone with iOS Safari 14+', 0, 7.5);
  addBulletItem('Android phones with Chrome 88+', 0, 7.5);
  addBulletItem('iPad 9th generation+', 0, 7.5);
  addBulletItem('Desktop: Chrome 88+, Firefox 87+, Safari 14+, Edge 88+', 0, 7.5);
  y += 2;

  addText('Not supported: Internet Explorer, very old phones, devices below 320px width', 7.5, 3);
  addText('If new browser versions break something after delivery: Will be charged at Rs. 500/hour to fix', 7.5, 4);

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 13: WHAT I'M RESPONSIBLE FOR
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('13. WHAT I\'M RESPONSIBLE FOR');

  addBulletItem('Building the website as specified', 0, 7.5);
  addBulletItem('Testing across listed browsers', 0, 7.5);
  addBulletItem('Delivering working files', 0, 7.5);
  addBulletItem('30 days of bug fixes', 0, 7.5);
  y += 3;

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 14: WHAT I'M NOT RESPONSIBLE FOR
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('14. WHAT I\'M NOT RESPONSIBLE FOR');

  const notRespItems = [
    'Hosting or server problems',
    'Email delivery issues',
    'Domain or registrar issues',
    'Hackers if you use weak passwords',
    'Website breaks after you modify it',
    'Google rankings (SEO is ongoing)',
    'Third-party service failures (maps, payments, etc.)',
    'Changes made by you or others after handover',
  ];
  notRespItems.forEach((item) => addBulletItem(item, 0, 7.5));
  y += 3;

  checkPage(15);
  y += 5;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SECTION 15: ACCEPTANCE
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  addHeading('15. ACCEPTANCE');

  addText('You accept this agreement by:', 8, 4);

  addBox(
    [`Option 1: Replying via WhatsApp: "I accept the Service Agreement dated ${data.date} for ${totalText} and agree to all terms"`],
    C.light,
    4,
    7.5,
    'center'
  );

  addBox(
    ['Option 2: Sending the deposit payment (payment = automatic acceptance)'],
    C.surface,
    4,
    7.5,
    'center'
  );

  addText('Screenshot saved on both sides as proof.', 7.5, 8);

  y += 6;

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // FOOTER
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  setColor(C.primary);
  doc.rect(MARGIN_LEFT, y, CONTENT_WIDTH, 16, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  setTextColor(C.white);
  doc.text(
    `${data.agreementNumber}  |  ${data.yourName}  |  ${data.yourPhone}  |  ${data.yourEmail}`,
    W / 2,
    y + 7,
    { align: 'center' }
  );

  return doc;
};
