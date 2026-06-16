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

export interface ClientGuideData {
  clinicName: string;
  doctorName: string;
  city: string;
  yourName: string;
  yourPhone: string;
  yourEmail: string;
  yourPortfolio: string;
  dealValue: number;
  date: string;
  supportPeriod: string;
}

export const fillClientGuideTemplate = (lead: Lead): ClientGuideData => {
  const settings = useSettingsStore.getState().owner;
  const now = new Date();
  const formatDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return {
    clinicName: lead.clinicName || 'Your Clinic',
    doctorName: lead.doctorName || 'Doctor',
    city: lead.city || 'Your City',
    yourName: settings.name || 'Sanju',
    yourPhone: BOSS_PHONE,
    yourEmail: BOSS_EMAIL,
    yourPortfolio: 'https://sanju-hardy-portfolio.vercel.app/',
    dealValue: lead.dealValue || 0,
    date: formatDate(now),
    supportPeriod: '30 days',
  };
};

export const generateClientGuideText = (data: ClientGuideData): string => {
  const hr = '\n' + '='.repeat(72) + '\n';
  const s = '\n' + '-'.repeat(72) + '\n';

  let t = '';
  const dealDisplay = data.dealValue ? `Rs. ${data.dealValue.toLocaleString('en-IN')}` : 'your investment';
  const totalSavings = 10150;

  // Cover
  t += `${data.clinicName.toUpperCase()}\n`;
  t += `Website Control Guide\n`;
  t += `Created Exclusively for Dr. ${data.doctorName}\n`;
  t += `${data.city}, Tamil Nadu\n`;
  t += `Date: ${data.date}\n`;
  t += hr;

  // Personal Message
  t += `\nA PERSONAL MESSAGE FOR YOU\n`;
  t += s;
  t += `\nDear Dr. ${data.doctorName},\n\n`;
  t += `This guide was built specifically for you and your clinic. Every instruction uses YOUR clinic name, YOUR services, YOUR team.\n\n`;
  t += `You invested ${dealDisplay} in your website. Most clinic owners pay agencies Rs. 500 to Rs. 2,000 every time they need a change.\n`;
  t += `With this guide, you do ALL of that yourself. Free. In under 2 minutes. Without calling anyone.\n`;
  t += hr;

  // Clinic Control Panel
  t += `\nTHE CLINIC CONTROL PANEL\n`;
  t += s;
  t += `\n"Day 1: I need to call someone to change my phone number"\n`;
  t += `"Day 7: Let me quickly update this myself"\n`;
  t += `"Day 30: I just added 3 new services in 5 minutes"\n\n`;
  t += `All your clinic information lives in: src/constants/constants.ts\n`;
  t += `This is the "Control Panel." Change this one file and your entire website updates.\n`;
  t += hr;

  // You Save
  t += `\nYOU SAVE Rs. 15,000+ EVERY YEAR\n\n`;
  t += `Most clinic owners pay agencies for every change. With this guide, all updates are FREE.\n`;
  const textPayback = data.dealValue ? Math.ceil(data.dealValue / totalSavings * 2) / 2 : 2;
  t += `Your ${dealDisplay} website investment pays for itself in approximately ${textPayback} years just from the changes you would otherwise pay for.\n`;
  t += hr;

  // Quick Reference
  t += `\nQUICK REFERENCE - ALL CHANGES AT A GLANCE\n\n`;
  t += `Change Type                  Open File               Look For\n`;
  t += `Phone number                constants.ts            phone:\n`;
  t += `Clinic address              constants.ts            address:\n`;
  t += `Email address               constants.ts            email:\n`;
  t += `Working hours               constants.ts            hours:\n`;
  t += `WhatsApp number             constants.ts            whatsappNumber:\n`;
  t += `Social media links          constants.ts            social:\n`;
  t += `Homepage text               constants.ts            HOME_HERO\n`;
  t += `Stats & numbers             constants.ts            HOME_STATS\n`;
  t += `Doctor profiles             constants.ts            TEAM_DATA\n`;
  t += `Services                    constants.ts            SERVICES_DATA\n`;
  t += `Patient reviews             constants.ts            TESTIMONIALS\n`;
  t += `FAQ                         constants.ts            FAQ_DATA\n`;
  t += `Blog posts                  constants.ts            BLOG_DATA\n`;
  t += `Images                      public/images/          Same filename\n`;
  t += hr;

  // Phone
  t += `\nCHANGE PHONE NUMBER (30 seconds)\n\n`;
  t += `1. Open constants.ts in GitHub\n`;
  t += `2. Find: phone: "(480) 555-0103",\n`;
  t += `3. Change to: phone: "9876543210",\n`;
  t += `4. Click "Commit changes"\n`;
  t += `5. Done! Website updates in 1-2 minutes\n\n`;
  t += `Keep the quotes "..." around your number.\n`;
  t += `Your savings: Rs. 500 every change.\n`;

  // Address
  t += `\nCHANGE ADDRESS (30 seconds)\n\n`;
  t += `1. Open constants.ts\n`;
  t += `2. Find: address: "123 Dental Street, Suite 100, Phoenix, AZ 85001",\n`;
  t += `3. Change to your clinic address\n`;
  t += `4. Click "Commit changes"\n`;

  // Email & Hours
  t += `\nCHANGE EMAIL & WORKING HOURS (45 seconds)\n\n`;
  t += `1. Open constants.ts\n`;
  t += `2. Find and update email: "yourclinic@email.com",\n`;
  t += `3. Find and update hours: "Mon - Sat, 9am - 8pm",\n`;
  t += `4. Click "Commit changes"\n`;

  // WhatsApp
  t += `\nCHANGE WHATSAPP NUMBER (30 seconds)\n`;
  t += `IMPORTANT: No + sign, no spaces, no dashes. Just numbers.\n\n`;
  t += `1. Find: whatsappNumber: "14805550103",\n`;
  t += `2. Replace: whatsappNumber: "919876543210",\n`;

  // Social
  t += `\nCHANGE SOCIAL MEDIA LINKS (1 minute)\n\n`;
  t += `Find the social: section and replace each URL with your clinic actual social media page.\n`;
  t += `Example:\n`;
  t += `  instagram: "https://instagram.com/smilecaredental",\n`;
  t += `  facebook: "https://facebook.com/smilecaredental",\n`;

  // Homepage
  t += `\nCHANGE HOMEPAGE TEXT & HEADINGS (2 minutes)\n\n`;
  t += `Find HOME_HERO. Change heading, subheading, button text, trust badge - all inside quote marks.\n`;

  // Stats
  t += `\nCHANGE STATS & NUMBERS (1 minute)\n\n`;
  t += `Find HOME_STATS. Each stat has: value (the number), suffix (+ or %), label (text below).\n`;

  // Doctors
  t += `\nCHANGE DOCTOR PROFILES (3 minutes per doctor)\n\n`;
  t += `Find TEAM_DATA. Each doctor has name, role, speciality, experience, bio, education.\n`;
  t += `To add a new doctor, copy a full block and paste after the last doctor.\n`;

  // Services
  t += `\nCHANGE SERVICES (3 minutes per service)\n\n`;
  t += `Find SERVICES_DATA. Each service has title, shortDesc, fullDesc, features, benefits, process.\n`;

  // Reviews
  t += `\nCHANGE PATIENT REVIEWS (2 minutes per review)\n\n`;
  t += `Find TESTIMONIALS. Each review has name, rating (1-5), text, service.\n`;

  // FAQ
  t += `\nCHANGE FAQ QUESTIONS (1 minute per question)\n\n`;
  t += `Find FAQ_DATA. Format: { q: "Question?", a: "Answer." }\n`;

  // Blog
  t += `\nCHANGE BLOG POSTS (5 minutes per article)\n\n`;
  t += `Find BLOG_DATA. Each post has slug, title, category, date, excerpt, content with sections.\n`;
  t += `For slug: lowercase, no spaces, hyphens instead of spaces.\n`;

  // Images
  t += `\nCHANGE IMAGES (2 minutes per image)\n\n`;
  t += `GOLDEN RULE: Keep the same filename. Just replace the file.\n\n`;
  t += `Image folders:\n`;
  t += `  public/images/logo/              - logo.svg\n`;
  t += `  public/images/hero/              - hero-bg.png\n`;
  t += `  public/images/team/              - Doctor photos\n`;
  t += `  public/images/services/          - Service images\n`;
  t += `  public/images/gallery/           - Before/after photos\n`;
  t += `  public/images/Blog/              - Blog covers\n`;
  t += `  public/images/testimonials/      - Patient photos\n`;
  t += `  public/images/about/             - About section\n`;
  t += `  public/images/working-process/   - Process step images\n`;
  t += `  public/images/book-appointment/  - Booking page image\n`;
  t += `On GitHub: go to folder, "Add file" > "Upload files", drag image, "Commit changes".\n`;

  // Publish
  t += `\nPUBLISH YOUR CHANGES LIVE\n\n`;
  t += `Method 1 - GitHub Website:\n`;
  t += `  1. Make changes\n`;
  t += `  2. Click green "Commit changes" button\n`;
  t += `  3. Website updates in 1-2 minutes\n`;
  t += `  4. Press Ctrl+F5 to hard refresh\n\n`;
  t += `Method 2 - From Your Computer:\n`;
  t += `  git add .\n`;
  t += `  git commit -m "updated clinic information"\n`;
  t += `  git push\n`;

  // What NOT to touch
  t += `\nWHAT NOT TO TOUCH\n\n`;
  t += `- Files in src/components/ - Layout could break\n`;
  t += `- node_modules/ folder - Site could crash\n`;
  t += `- Any line before the = sign - Code stops working\n`;
  t += `- Commas at end of lines - Website shows error\n`;
  t += `- Brackets { } [ ] - Structure breaks\n`;
  t += `- Folder structure / file names - Images wont load\n\n`;
  t += `GOLDEN RULE: Only change text INSIDE quote marks "...".\n`;

  // Troubleshooting
  t += `\nQUICK TROUBLESHOOTING\n\n`;
  t += `Problem                    Likely Cause            Fix\n`;
  t += `Website not updating      Cache                   Ctrl+F5 or wait 2 min\n`;
  t += `Error/blank page          Missing comma/bracket   Check your edit\n`;
  t += `Images not loading        Wrong filename          Match exact filename (case matters!)\n`;
  t += `WhatsApp not working      Wrong format            No + or spaces in number\n`;
  t += `Social not working        Wrong URL               Must start with https://\n\n`;
  t += `To UNDO: Go to GitHub > Click file > "History" > Find previous version > Copy > Paste > Commit\n`;

  // Need Help
  t += `\nNEED HELP?\n\n`;
  t += `Your Developer: ${data.yourName}\n`;
  t += `WhatsApp: ${BOSS_PHONE}\n`;
  t += `Email: ${BOSS_EMAIL}\n`;
  t += `Portfolio: https://sanju-hardy-portfolio.vercel.app/\n\n`;
  t += `Response Times:\n`;
  t += `  Critical (website down): 4 hours\n`;
  t += `  Normal (change request): 24 hours\n`;
  t += `  Low (suggestion): 48 hours\n\n`;
  t += `Support Period:\n`;
  t += `  First ${data.supportPeriod} after launch: Free\n`;
  t += `  After 30 days: Rs. 500/hour\n`;

  // Certificate
  t += `\nINDEPENDENCE CERTIFICATE\n\n`;
  t += `This certifies that Dr. ${data.doctorName}\n`;
  t += `${data.clinicName}, ${data.city}, Tamil Nadu\n\n`;
  t += `has completed the website control training and is now officially independent from developer dependency.\n\n`;
  t += `You can now:\n`;
  t += `- Change phone, address, email yourself - free\n`;
  t += `- Update doctor profiles, services, reviews anytime\n`;
  t += `- Modify homepage text, stats, and images\n`;
  t += `- Publish changes live in under 2 minutes\n`;
  t += `- Save Rs. ${totalSavings.toLocaleString('en-IN')} every year\n`;
  t += `- Truly own and control your own website\n\n`;
  t += `Proudly built for ${data.clinicName}\n`;
  t += `${data.yourName} | ${BOSS_PHONE} | ${BOSS_EMAIL}\n\n`;
  t += `"The best investment is in tools that set you free." - ${data.yourName}\n`;
  t += hr;

  return t;
};

export const generateClientGuidePDF = (data: ClientGuideData): jsPDF => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210;
  const H = 297;
  const ML = 12;
  const MR = 12;
  const CW = W - ML - MR;
  const PB = 270;
  const FH = 12;

  let y = 20;
  let page = 1;
  const dealDisplay = data.dealValue ? `Rs. ${data.dealValue.toLocaleString('en-IN')}` : 'your investment';
  const totalSavings = 10150;

  function setColor(c: ColorTuple) { doc.setFillColor(c[0], c[1], c[2]); }
  function setTextColor(c: ColorTuple) { doc.setTextColor(c[0], c[1], c[2]); }

  function footer() {
    doc.setFillColor(C.primaryDark[0], C.primaryDark[1], C.primaryDark[2]);
    doc.rect(0, H - FH, W, FH, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    setTextColor([200, 210, 255]);
    doc.text(`Page ${page}  |  Confidential - ${data.clinicName}  |  Built by ${data.yourName}`, W / 2, H - 3.5, { align: 'center' });
  }

  function checkPage(n: number = 16) {
    if (y + n > PB) {
      footer();
      doc.addPage();
      page++;
      y = 20;
    }
  }

  function sectionH(text: string, size: number = 13) {
    checkPage(size + 10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    setTextColor(C.dark);
    doc.text(text, ML + 2, y + size * 0.65);
    y += size * 0.45 + 8;
  }

  function subH(text: string, fs: number = 9.5) {
    checkPage(fs + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fs);
    setTextColor(C.primary);
    doc.text(text, ML + 2, y);
    y += fs * 0.4 + 5;
  }

  function body(text: string, fs: number = 8.5, sp: number = 4) {
    checkPage(fs + sp);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fs);
    setTextColor(C.dark);
    const lines = doc.splitTextToSize(text, CW - 4);
    doc.text(lines, ML + 2, y);
    y += lines.length * (fs * 0.38) + sp;
  }

  function boldBody(text: string, fs: number = 8.5, sp: number = 4) {
    checkPage(fs + sp);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fs);
    setTextColor(C.dark);
    const lines = doc.splitTextToSize(text, CW - 4);
    doc.text(lines, ML + 2, y);
    y += lines.length * (fs * 0.38) + sp;
  }

  function bullet(items: string[], fs: number = 8, sp: number = 3) {
    items.forEach((item) => {
      checkPage(fs + sp);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(fs);
      setTextColor(C.dark);
      const lines = doc.splitTextToSize(item, CW - 10);
      doc.text('\u2022', ML + 3, y);
      doc.text(lines, ML + 8, y);
      y += Math.max(1, lines.length) * (fs * 0.38) + sp;
    });
    y += 2;
  }

  function smallTable(head: string[], rows: string[][], colW: number[] | null = null) {
    checkPage(8);
    const w = colW || Array(head.length).fill(CW / head.length);
    const rh = 6;
    const hh = 7;

    setColor(C.primary);
    doc.roundedRect(ML + 2, y, CW - 4, hh, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setTextColor(C.white);
    let hx = ML + 5;
    head.forEach((h, i) => {
      const tw = doc.getTextWidth(h);
      const cw = w[i] - 3;
      if (tw > cw) {
        doc.setFontSize(6.5);
        doc.text(h, hx, y + 5);
        doc.setFontSize(7.5);
      } else {
        doc.text(h, hx, y + 5);
      }
      hx += w[i];
    });
    y += hh;

    const rowHeights: number[] = [];
    rows.forEach((row) => {
      let maxH = rh;
      row.forEach((cell, ci) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        const lines = doc.splitTextToSize(cell, w[ci] - 4);
        const needed = Math.max(1, lines.length) * 4.5 + 1;
        if (needed > maxH) maxH = needed;
      });
      rowHeights.push(maxH);
    });

    rows.forEach((row, ri) => {
      const rh = rowHeights[ri]!;
      checkPage(rh + 4);
      setColor(ri % 2 === 0 ? C.surface : C.white);
      doc.roundedRect(ML + 2, y, CW - 4, rh, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      setTextColor(C.dark);
      let bx = ML + 5;
      row.forEach((cell, ci) => {
        const lines = doc.splitTextToSize(cell, w[ci] - 4);
        let ly = y + 4;
        lines.forEach((l: string) => {
          doc.text(l, bx, ly);
          ly += 4.2;
        });
        bx += w[ci];
      });
      y += rh;
    });
    y += 2;
  }

  function box(lines: string[], bg: ColorTuple = C.light, pd: number = 4, fs: number = 7.5) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fs);
    const wrapped: string[] = [];
    lines.forEach((l) => {
      const p = doc.splitTextToSize(l, CW - 8 - pd * 2);
      p.forEach((s: string) => wrapped.push(s));
    });
    const lh = fs * 0.5;
    const th = wrapped.length * lh + pd * 2 + 2;
    checkPage(th + 5);
    setColor(bg);
    doc.roundedRect(ML + 2, y, CW - 4, th, 2, 2, 'F');
    let by = y + pd + fs * 0.35;
    wrapped.forEach((l) => {
      setTextColor(C.dark);
      doc.text(l, ML + 4 + pd, by);
      by += lh;
    });
    y += th + 5;
  }

  function codeBlock(code: string[], fs: number = 6.5) {
    doc.setFont('courier', 'normal');
    doc.setFontSize(fs);
    const wrapped: string[] = [];
    code.forEach((l) => {
      const p = doc.splitTextToSize(l, CW - 12);
      p.forEach((s: string) => wrapped.push(s));
    });
    const lh = fs * 0.5 + 0.5;
    const pd = 3;
    const th = wrapped.length * lh + pd * 2 + 2;
    checkPage(th + 5);
    setColor([45, 55, 72]);
    doc.roundedRect(ML + 2, y, CW - 4, th, 2, 2, 'F');
    setColor([55, 65, 82]);
    doc.roundedRect(ML + 2, y, CW - 4, th, 2, 2, 'S');
    let by = y + pd + fs * 0.4;
    wrapped.forEach((l) => {
      setTextColor([220, 230, 255]);
      doc.text(l, ML + 6, by);
      by += lh;
    });
    y += th + 5;
  }

  function spacer(h: number = 3) { y += h; }

  function smallNote(text: string, fs: number = 7) {
    checkPage(fs + 4);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(fs);
    setTextColor(C.mid);
    const lines = doc.splitTextToSize(text, CW - 4);
    doc.text(lines, ML + 2, y);
    y += lines.length * (fs * 0.38) + 3;
  }

  // ════════════════════════════════════════════
  // COVER PAGE
  // ════════════════════════════════════════════

  setColor(C.primaryDark);
  doc.rect(0, 0, W, 4, 'F');
  setColor(C.primary);
  doc.rect(0, 4, W, 55, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  setTextColor([200, 210, 255]);
  doc.text('CLIENT GUIDE', W / 2, 13, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  setTextColor(C.white);
  doc.text(data.clinicName.toUpperCase(), W / 2, 25, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Website Control Guide', W / 2, 33, { align: 'center' });

  doc.setFontSize(6.5);
  doc.text(`Created Exclusively for Dr. ${data.doctorName}`, W / 2, 40, { align: 'center' });
  doc.text(`${data.city}, Tamil Nadu`, W / 2, 45.5, { align: 'center' });
  doc.text(`Date: ${data.date}`, W / 2, 51, { align: 'center' });

  // Quote
  y = 70;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  setTextColor(C.mid);
  doc.text('"The best investment is in tools that set you free."', W / 2, y, { align: 'center' });
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(`- ${data.yourName}`, W / 2, y, { align: 'center' });
  y += 10;

  // ════════════════════════════════════════════
  // PERSONAL MESSAGE
  // ════════════════════════════════════════════

  sectionH('A Personal Message For You');

  body(`Dear Dr. ${data.doctorName},`, 9.5, 5);

  body(`This guide was built specifically for you and your clinic. Not a generic PDF. Not a copy-paste template. Every instruction, every example uses YOUR clinic name, YOUR services, YOUR team.`, 8.5, 5);

  body(`You invested ${dealDisplay} in your website. That's smart. But here's what makes this investment 10x smarter:`, 8.5, 5);

  box([
    `Most clinic owners pay agencies Rs. 500 to Rs. 2,000 every single time they need a small change - a phone number update, a new doctor photo, a blog post.`,
    `With this guide, you do ALL of that yourself. Free. In under 2 minutes. Without calling anyone.`,
  ], C.light, 5, 8.5);

  body(`Let's begin.`, 9, 4);

  // ════════════════════════════════════════════
  // TABLE OF CONTENTS
  // ════════════════════════════════════════════

  sectionH('Table of Contents');

  const tocItems = [
    ['1', 'The Clinic Control Panel', 'Your Website Brain'],
    ['2', 'You Save Rs. 15,000+ Every Year', 'Cost savings breakdown'],
    ['3', 'Quick Reference', 'All changes at a glance'],
    ['4', 'Change Phone Number', '30 second update'],
    ['5', 'Change Address', '30 second update'],
    ['6', 'Change Email & Working Hours', '45 second update'],
    ['7', 'Change WhatsApp Number', '30 second update'],
    ['8', 'Change Social Media Links', '1 minute update'],
    ['9', 'Change Homepage Text & Headings', '2 minute update'],
    ['10', 'Change Stats & Numbers', '1 minute update'],
    ['11', 'Change Doctor Profiles', '3 minutes per doctor'],
    ['12', 'Change Services', '3 minutes per service'],
    ['13', 'Change Patient Reviews', '2 minutes per review'],
    ['14', 'Change FAQ Questions', '1 minute per question'],
    ['15', 'Change Blog Posts', '5 minutes per article'],
    ['16', 'Change Images', '2 minutes per image'],
    ['17', 'Publish Your Changes Live', 'Auto-deploy in 1-2 min'],
    ['18', 'What NOT to Touch', 'Safety guide'],
    ['19', 'Quick Troubleshooting', 'Fix common issues'],
    ['20', 'Need Help?', 'Developer contact'],
    ['21', 'Your Independence Certificate', 'You are in control'],
  ];

  tocItems.forEach(([num, title, desc]) => {
    checkPage(6);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setTextColor(C.primary);
    doc.text(`${num}.`, ML + 2, y);
    doc.setFont('helvetica', 'normal');
    setTextColor(C.dark);
    doc.text(title, ML + 10, y);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(6.5);
    setTextColor(C.mid);
    doc.text(desc, ML + 10, y + 4);
    y += 8;
  });
  y += 3;

  // ════════════════════════════════════════════
  // THE CLINIC CONTROL PANEL
  // ════════════════════════════════════════════

  sectionH('The Clinic Control Panel');

  boldBody('Day 1: "I need to call someone to change my phone number"', 8.5, 3);
  boldBody('Day 7: "Let me quickly update this myself"', 8.5, 3);
  boldBody('Day 30: "I just added 3 new services in 5 minutes"', 8.5, 4);

  subH('What is the Clinic Control Panel?');

  body('Think of your website like a modern car:', 8.5, 3);
  bullet([
    'The design, animations, and layout = the car body and paint',
    'The hosting, security, speed = the engine and wheels',
    'The content (your phone, address, services, team) = the dashboard controls',
  ], 8, 2);
  body(`You don't need to know how the engine works to change the AC temperature. Similarly, you don't need to know coding to change your website content.`, 8.5, 5);

  box([
    `The "Clinic Control Panel" is a single file called constants.ts that holds ALL your clinic information. Change this one file, and your entire website updates.`,
  ], C.light, 5, 8.5);

  subH('Where Is This File?');
  codeBlock([
    `your-website-folder/`,
    `  src/`,
    `    constants/`,
    `      constants.ts   <-- THIS IS THE ONE (the Control Panel)`,
  ]);

  subH('How to Open It');
  body('1. Go to your GitHub repository (I will give you the link)', 8, 2);
  body('2. Click on src -> constants -> constants.ts', 8, 2);
  body('3. Click the pencil icon (top-right of the file)', 8, 2);
  body('4. You will see text inside the file - this is your Control Panel', 8, 3);

  subH('What You See Inside');
  codeBlock([
    `phone: "(987) 654-3210",`,
    `address: "123 Main Street, Coimbatore",`,
    `email: "hello@smilecare.com",`,
  ]);
  box([
    `Rule: Only change the text INSIDE the quote marks "...". Don't touch anything else.`,
  ], [255, 237, 213], 4, 8);

  subH('Save After Editing');
  body('Scroll down and click the green "Commit changes" button. That is it.', 8.5, 4);

  // ════════════════════════════════════════════
  // YOU SAVE MONEY
  // ════════════════════════════════════════════

  sectionH('You Save Rs. 15,000+ Every Year');

  body(`Here's what most clinic owners pay when they depend on developers or agencies:`, 8.5, 4);

  smallTable(
    ['Change Type', 'Agency Cost', 'With Guide', 'You Save'],
    [
      ['Change phone number', 'Rs. 500', 'Free', 'Rs. 500'],
      ['Add new doctor profile', 'Rs. 1,000 - 2,000', 'Free', 'Rs. 1,500'],
      ['Update service details', 'Rs. 1,000', 'Free', 'Rs. 1,000'],
      ['Update 5 blog posts', 'Rs. 2,500 - 5,000', 'Free', 'Rs. 3,750'],
      ['Swap 10 images', 'Rs. 1,000 - 2,000', 'Free', 'Rs. 1,500'],
      ['Add patient reviews', 'Rs. 500', 'Free', 'Rs. 500'],
      ['Update WhatsApp number', 'Rs. 300', 'Free', 'Rs. 300'],
      ['Change FAQ answers', 'Rs. 500', 'Free', 'Rs. 500'],
      ['Update social media links', 'Rs. 300', 'Free', 'Rs. 300'],
      ['Update clinic address', 'Rs. 300', 'Free', 'Rs. 300'],
    ],
    [52, 35, 28, 28]
  );

  smallTable(
    ['', ''],
    [
      ['Total if you called someone every time', 'Rs. 7,900 - Rs. 12,400'],
      ['Total with this guide', 'Rs. 0'],
      ['You keep in your pocket every year', `Rs. ${totalSavings.toLocaleString('en-IN')}`],
    ],
    [80, 60]
  );

  const paybackYears = data.dealValue ? data.dealValue / totalSavings : 0;
  let paybackText = 'pays for itself in 2 years';
  if (paybackYears > 0) {
    const rounded = Math.ceil(paybackYears * 2) / 2;
    paybackText = rounded <= 1
      ? 'pays for itself in less than 1 year'
      : `pays for itself in approximately ${rounded} years`;
  }

  box([
    `Your ${dealDisplay} website investment ${paybackText} just from the changes you would otherwise pay for. And after Year 2, it's pure savings.`,
  ], [220, 252, 231], 4, 8);

  // ════════════════════════════════════════════
  // QUICK REFERENCE
  // ════════════════════════════════════════════

  sectionH('Quick Reference - All Changes at a Glance');

  smallTable(
    ['I Want To Change...', 'Open File', 'Look For This...'],
    [
      ['Phone number', 'constants.ts', 'phone:'],
      ['Clinic address', 'constants.ts', 'address:'],
      ['Email address', 'constants.ts', 'email:'],
      ['Working hours', 'constants.ts', 'hours:'],
      ['WhatsApp number', 'constants.ts', 'whatsappNumber:'],
      ['Instagram link', 'constants.ts', 'instagram:'],
      ['Facebook link', 'constants.ts', 'facebook:'],
      ['Formspree form ID', 'constants.ts', 'formspreeId:'],
      ['Hero heading text', 'constants.ts', 'HOME_HERO -> heading:'],
      ['Hero subheading', 'constants.ts', 'HOME_HERO -> subheading:'],
      ['Stats numbers', 'constants.ts', 'HOME_STATS'],
      ['Doctor profiles', 'constants.ts', 'TEAM_DATA'],
      ['Services offered', 'constants.ts', 'SERVICES_DATA'],
      ['Patient reviews', 'constants.ts', 'TESTIMONIALS'],
      ['FAQ', 'constants.ts', 'FAQ_DATA'],
      ['Blog articles', 'constants.ts', 'BLOG_DATA'],
      ['Logo image', 'public/images/logo/', 'logo.svg'],
      ['Hero background', 'public/images/hero/', 'Same filename'],
      ['Doctor photos', 'public/images/team/', 'Same filenames'],
      ['Service images', 'public/images/services/', 'Same filenames'],
      ['Gallery images', 'public/images/gallery/', 'Same filenames'],
      ['Blog cover images', 'public/images/Blog/', 'Same filenames'],
      ['Testimonial photos', 'public/images/testimonials/', 'Same filenames'],
      ['About section images', 'public/images/about/', 'Same filenames'],
    ],
    [50, 48, 50]
  );

  // ════════════════════════════════════════════
  // CHANGE PHONE NUMBER
  // ════════════════════════════════════════════

  sectionH('Change Phone Number');
  smallNote('Time needed: 30 seconds');

  box([
    `Without this guide: Call developer -> Wait 24 hours -> Pay Rs. 500`,
    `With this guide: Open file -> Edit text -> Commit -> Done!`,
  ], [254, 243, 199], 4, 7.5);

  body('1. Open constants.ts in GitHub', 8, 2);
  body('2. Find this line:', 8, 2);
  codeBlock([`phone: "(480) 555-0103",`]);
  body('3. Change it to your number:', 8, 2);
  codeBlock([`phone: "9876543210",`]);
  box([
    `Important: Keep the quotes "..." around your number`,
  ], [255, 237, 213], 4, 7.5);
  body('4. Scroll down and click "Commit changes"', 8, 2);
  body('5. Done! Your website updates automatically in 1-2 minutes', 8, 3);

  smallNote('Your savings: Rs. 500 every time you would otherwise pay someone');

  // ════════════════════════════════════════════
  // CHANGE ADDRESS
  // ════════════════════════════════════════════

  sectionH('Change Address');
  smallNote('Time needed: 30 seconds');

  body('1. Open constants.ts', 8, 2);
  body('2. Find:', 8, 2);
  codeBlock([`address: "123 Dental Street, Suite 100, Phoenix, AZ 85001",`]);
  body('3. Change to your clinic address:', 8, 2);
  codeBlock([`address: "Your Clinic Address, Coimbatore, Tamil Nadu",`]);
  body('4. Click "Commit changes"', 8, 2);
  body('5. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE EMAIL & HOURS
  // ════════════════════════════════════════════

  sectionH('Change Email & Working Hours');
  smallNote('Time needed: 45 seconds');

  body('1. Open constants.ts', 8, 2);
  body('2. Find:', 8, 2);
  codeBlock([`email: "hello@oralcare.com",`]);
  body('   Change to:', 8, 2);
  codeBlock([`email: "yourclinic@email.com",`]);
  body('3. Find:', 8, 2);
  codeBlock([`hours: "Mon - Fri, 8am - 6pm",`]);
  body('   Change to your hours:', 8, 2);
  codeBlock([`hours: "Mon - Sat, 9am - 8pm",`]);
  body('4. Click "Commit changes"', 8, 2);
  body('5. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE WHATSAPP NUMBER
  // ════════════════════════════════════════════

  sectionH('Change WhatsApp Number');
  smallNote('Time needed: 30 seconds');

  box([
    `IMPORTANT RULE: No + sign, no spaces, no dashes. Just numbers with country code.`,
  ], [255, 237, 213], 4, 8);

  body('1. Open constants.ts', 8, 2);
  body('2. Find:', 8, 2);
  codeBlock([`whatsappNumber: "14805550103",`]);
  body('3. Replace with your number (country code + number):', 8, 2);
  codeBlock([`whatsappNumber: "919876543210",`]);
  body('4. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE SOCIAL MEDIA LINKS
  // ════════════════════════════════════════════

  sectionH('Change Social Media Links');
  smallNote('Time needed: 1 minute');

  body('1. Open constants.ts', 8, 2);
  body('2. Find the social: section:', 8, 2);
  codeBlock([
    `social: {`,
    `  instagram: "https://instagram.com/",`,
    `  linkedin:  "https://linkedin.com/",`,
    `  twitter:   "https://twitter.com/",`,
    `  facebook:  "https://facebook.com/",`,
    `},`,
  ]);
  body('3. Replace each URL with your clinic actual social page:', 8, 2);
  codeBlock([
    `social: {`,
    `  instagram: "https://instagram.com/smilecaredental",`,
    `  linkedin:  "https://linkedin.com/company/smilecaredental",`,
    `  twitter:   "https://twitter.com/smilecaredental",`,
    `  facebook:  "https://facebook.com/smilecaredental",`,
    `},`,
  ]);
  body('4. Click "Commit changes"', 8, 2);
  body('5. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE HOMEPAGE TEXT
  // ════════════════════════════════════════════

  sectionH('Change Homepage Text & Headings');
  smallNote('Time needed: 2 minutes');

  body('The big text on your homepage lives inside HOME_HERO.', 8.5, 3);
  body('1. Open constants.ts', 8, 2);
  body('2. Find HOME_HERO', 8, 2);
  body('3. You will see:', 8, 2);
  codeBlock([
    `export const HOME_HERO: HeroData = {`,
    `  heading: "Prepare to enhance your smile",`,
    `  subheading: "Professional dental care that boosts...",`,
    `  ctaPrimary: { text: "Book Appointment", path: "/book-appointment" },`,
    `  ctaSecondary: { text: "Explore Services", path: "/services" },`,
    `  trustBadge: "Trusted by 1,200+ Patients",`,
    `  trustSub: "4.9 Star Average Rating",`,
    `}`,
  ]);
  body('4. Change the text inside any quote marks:', 8, 3);

  smallTable(
    ['Field', 'What it is', 'Change to...'],
    [
      ['heading:', 'Big homepage headline', 'Your clinic main message'],
      ['subheading:', 'Smaller text below', 'Short description'],
      ['ctaPrimary.text:', 'Main button', 'Book Appointment'],
      ['ctaSecondary.text:', 'Second button', 'Our Services'],
      ['trustBadge:', 'Trust badge', 'Trusted by 5,000+ Patients'],
      ['trustSub:', 'Below the badge', '4.9 Star Average Rating'],
    ],
    [40, 45, 60]
  );

  spacer(3);
  body('5. Click "Commit changes"', 8, 4);
  body('6. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE STATS
  // ════════════════════════════════════════════

  sectionH('Change Stats & Numbers');
  smallNote('Time needed: 1 minute');

  body('The animated numbers on your homepage live inside HOME_STATS.', 8.5, 3);
  body('1. Open constants.ts', 8, 2);
  body('2. Find HOME_STATS', 8, 2);
  body('3. You will see:', 8, 2);
  codeBlock([
    `export const HOME_STATS: StatData[] = [`,
    `  { value: 1200, suffix: "+", label: "Patients Served" },`,
    `  { value: 60, suffix: "+", label: "Years Experience" },`,
    `  { value: 85, suffix: "%", label: "Happy Smiles" },`,
    `  { value: 94, suffix: "%", label: "5-Star Reviews" },`,
    `]`,
  ]);
  body('4. Change the numbers:', 8, 3);
  smallTable(
    ['Field', 'What it is'],
    [
      ['value:', 'The number (e.g., 1500)'],
      ['suffix:', 'Symbol after number (+, %)'],
      ['label:', 'Text below number'],
    ],
    [40, 100]
  );
  body('5. Example:', 8, 2);
  codeBlock([
    `export const HOME_STATS: StatData[] = [`,
    `  { value: 5000, suffix: "+", label: "Happy Patients" },`,
    `  { value: 15, suffix: "+", label: "Years Experience" },`,
    `  { value: 98, suffix: "%", label: "Satisfaction Rate" },`,
    `  { value: 4.9, suffix: "", label: "Google Rating" },`,
    `]`,
  ]);
  body('6. Click "Commit changes"', 8, 2);
  body('7. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE DOCTOR PROFILES
  // ════════════════════════════════════════════

  sectionH('Change Doctor Profiles');
  smallNote('Time needed: 3 minutes per doctor');

  body('1. Open constants.ts', 8, 2);
  body('2. Find TEAM_DATA', 8, 2);
  body('3. Each doctor looks like:', 8, 2);
  codeBlock([
    `{`,
    `  id: 1,`,
    `  slug: "dr-sarah",`,
    `  name: "Dr. Sarah Chen",`,
    `  role: "Lead Dentist",`,
    `  speciality: "Cosmetic & Restorative Dentistry",`,
    `  experience: "15+ years",`,
    `  image: IMAGES.team.doctor1,`,
    `  bio: "Dr. Sarah Chen is a leading cosmetic dentist...",`,
    `  education: ["DDS, University of California", "Residency at UCLA"],`,
    `}`,
  ]);
  body('4. Change text inside quotes:', 8, 3);
  smallTable(
    ['Field', 'What it is', 'Change to...'],
    [
      ['name:', 'Doctor full name', 'Dr. Ramesh Kumar'],
      ['role:', 'Their position', 'Lead Dentist'],
      ['speciality:', 'Specialty area', 'Their specialty'],
      ['experience:', 'Years', '20+ years'],
      ['bio:', 'Description', 'Write their story'],
      ['education:', 'Qualifications', 'Their degrees'],
    ],
    [35, 55, 55]
  );

  spacer(3);
  body('5. To add a new doctor, copy a full block (from { to }), paste after the last doctor, and update details. Set id: to the next number.', 8, 3);
  body('6. Doctor photos go in the public/images/team/ folder (explained in the Images section)', 8, 2);
  body('7. Click "Commit changes"', 8, 2);
  body('8. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE SERVICES
  // ════════════════════════════════════════════

  sectionH('Change Services');
  smallNote('Time needed: 3 minutes per service');

  body('1. Open constants.ts', 8, 2);
  body('2. Find SERVICES_DATA', 8, 2);
  body('3. Each service looks like:', 8, 2);
  codeBlock([
    `{`,
    `  id: 1,`,
    `  slug: "teeth-whitening",`,
    `  title: "Teeth Whitening",`,
    `  shortDesc: "Professional teeth whitening...",`,
    `  fullDesc: "Long description of the service...",`,
    `  features: ["Painless procedure", "Instant results"],`,
    `}`,
  ]);
  body('4. Change what is inside quotes:', 8, 3);
  smallTable(
    ['Field', 'What it is'],
    [
      ['title:', 'Service name (e.g., "Root Canal Treatment")'],
      ['shortDesc:', 'Short description (appears on cards)'],
      ['fullDesc:', 'Full description (service page)'],
      ['features:', 'List of key features'],
      ['benefits:', 'List of patient benefits'],
      ['process:', 'Step-by-step treatment process'],
    ],
    [35, 110]
  );
  body('5. Click "Commit changes"', 8, 2);
  body('6. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE PATIENT REVIEWS
  // ════════════════════════════════════════════

  sectionH('Change Patient Reviews');
  smallNote('Time needed: 2 minutes per review');

  body('1. Open constants.ts', 8, 2);
  body('2. Find TESTIMONIALS', 8, 2);
  body('3. Each review looks like:', 8, 2);
  codeBlock([
    `{`,
    `  id: 1,`,
    `  name: "John D.",`,
    `  role: "Patient",`,
    `  rating: 5,`,
    `  text: "Amazing experience! The team was so...",`,
    `  service: "Dental Implants",`,
    `}`,
  ]);
  body('4. Change:', 8, 3);
  smallTable(
    ['Field', 'What it is'],
    [
      ['name:', 'Patient name'],
      ['rating:', 'Star rating (1-5)'],
      ['text:', 'Review text'],
      ['service:', 'Which service they received'],
    ],
    [35, 110]
  );

  spacer(3);
  body('5. Click "Commit changes"', 8, 2);
  body('6. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE FAQ
  // ════════════════════════════════════════════

  sectionH('Change FAQ Questions');
  smallNote('Time needed: 1 minute per question');

  body('1. Open constants.ts', 8, 2);
  body('2. Find FAQ_DATA', 8, 2);
  body('3. Each FAQ looks like:', 8, 2);
  codeBlock([
    `{ q: "How often should I visit the dentist?",`,
    `  a: "We recommend visiting every 6 months..." }`,
  ]);
  body('4. Change:', 8, 2);
  bullet(['q: = the question', 'a: = the answer'], 8, 2);
  body('5. Click "Commit changes"', 8, 2);
  body('6. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE BLOG POSTS
  // ════════════════════════════════════════════

  sectionH('Change Blog Posts');
  smallNote('Time needed: 5 minutes per article');

  body('1. Open constants.ts', 8, 2);
  body('2. Find BLOG_DATA', 8, 2);
  body('3. Each blog post looks like:', 8, 2);
  codeBlock([
    `{`,
    `  id: 1,`,
    `  slug: "teeth-whitening-guide",`,
    `  title: "The Complete Guide to Teeth Whitening",`,
    `  category: "Cosmetic Dentistry",`,
    `  date: "March 15, 2026",`,
    `  readTime: "5 min read",`,
    `  excerpt: "Short summary...",`,
    `  content: {`,
    `    intro: "Opening paragraph...",`,
    `    sections: [`,
    `      { heading: "What is teeth whitening?", body: "..." },`,
    `    ],`,
    `  },`,
    `}`,
  ]);
  body('4. Change any text inside quotes', 8, 2);
  body('5. For slug: use lowercase letters, no spaces, hyphens instead of spaces', 8, 2);
  box([`Example: "how-to-care-for-your-teeth"`], C.light, 3, 7.5);
  body('6. Click "Commit changes"', 8, 2);
  body('7. Done!', 8, 4);

  // ════════════════════════════════════════════
  // CHANGE IMAGES
  // ════════════════════════════════════════════

  sectionH('Change Images');
  smallNote('Time needed: 2 minutes per image');

  box([
    `THE GOLDEN RULE: Keep the same filename. Just replace the file.`,
    `Example: If the logo is logo.svg, save your new logo with the exact same name logo.svg and upload to the same folder.`,
  ], [254, 243, 199], 4, 8);

  subH('Folder Guide');
  smallTable(
    ['Image Type', 'Folder Path', 'Actual Filename'],
    [
      ['Logo', 'public/images/logo/', 'logo.svg'],
      ['Hero background', 'public/images/hero/', 'hero-bg.png'],
      ['Doctor 1 photo', 'public/images/team/', 'MALE DOCTOR_Young Professional.jpg'],
      ['Doctor 2 photo', 'public/images/team/', 'FEMALE DOCTOR_Senior Expert.jpg'],
      ['Doctor 3 photo', 'public/images/team/', 'MALE DOCTOR_Senior Expert.jpg'],
      ['Doctor 4 photo', 'public/images/team/', 'FEMALE DOCTOR_Young Confident.jpg'],
      ['Service 1 image', 'public/images/services/', 'general-dentistry.png'],
      ['Service 2 image', 'public/images/services/', 'orthodontics-care.png'],
      ['Service 3 image', 'public/images/services/', 'cosmetic-dentistry.png'],
      ['Service 4 image', 'public/images/services/', 'oral-surgery.png'],
      ['Gallery before/after', 'public/images/gallery/', 'before_image.jpg / after_image.jpg'],
      ['Blog cover 1', 'public/images/Blog/', '5-simple-tips-healthier-teeth.jpg'],
      ['Testimonial avatar 1', 'public/images/testimonials/', 'review_one.png'],
      ['About section', 'public/images/about/', 'about_preview.png'],
      ['Process step 1', 'public/images/working-process/', 'Consultation_Assessment.png'],
      ['Booking hero', 'public/images/book-appointment/', 'book_appoinment_image.jpg'],
    ],
    [35, 58, 52]
  );

  spacer(4);
  subH('How to Upload on GitHub');
  body('1. Go to the folder (e.g., public/images/team/)', 8, 2);
  body('2. Click "Add file" -> "Upload files"', 8, 2);
  body('3. Drag your new image file in', 8, 2);
  body('4. Important: Make sure the filename matches exactly (including capital letters!)', 7.5, 2);
  body('5. Scroll down and click "Commit changes"', 8, 2);
  body('6. Done!', 8, 4);

  // ════════════════════════════════════════════
  // PUBLISH
  // ════════════════════════════════════════════

  sectionH('Publish Your Changes Live');

  subH('Method 1: Using GitHub Website (Easiest)');
  body('This is what you will use 90% of the time.', 8.5, 3);
  body('1. Make your changes following the steps above', 8, 2);
  body('2. Click the green "Commit changes" button', 8, 2);
  body('3. Your website updates automatically in 1-2 minutes', 8, 2);
  body('4. Open your website and refresh (Ctrl+F5 for hard refresh)', 8, 3);
  box([`That is it. You do not need to do anything else. Cloudflare auto-deploys.`], C.light, 4, 8);

  subH('Method 2: Using Your Computer');
  body('For bigger changes (like replacing many images at once):', 8.5, 2);
  body('1. Open Command Prompt (search "cmd" in Windows)', 8, 2);
  body('2. Type:', 8, 2);
  codeBlock([
    `cd Desktop\\smile-care-dental-website`,
  ]);
  body('   (or wherever your website folder is)', 7.5, 2);
  body('3. Tell Git you want to publish:', 8, 2);
  codeBlock([
    `git add .`,
    `git commit -m "updated clinic information"`,
    `git push`,
  ]);
  body('4. Done! Website updates in 1-2 minutes.', 8, 4);

  // ════════════════════════════════════════════
  // WHAT NOT TO TOUCH
  // ════════════════════════════════════════════

  sectionH('What NOT to Touch');

  smallTable(
    ['Do Not Touch This', 'What Could Happen'],
    [
      ['Files inside src/components/ folder', 'Website layout could break'],
      ['Files inside node_modules/ folder', 'Entire site could crash'],
      ['Any line BEFORE the = sign', 'Code stops working'],
      ['Commas (,) at end of lines', 'Website shows error'],
      ['Opening or closing brackets { } [ ]', 'Structure breaks'],
      ['Any file ending in .tsx (unless told)', 'Component could break'],
      ['Folder structure / file names', 'Images will not load'],
    ],
    [70, 70]
  );

  box([
    `GOLDEN RULE: Only change the text INSIDE quote marks "...".`,
    `If you are not sure about something - WhatsApp me. I am here for you.`,
  ], [254, 243, 199], 4, 8);

  // ════════════════════════════════════════════
  // TROUBLESHOOTING
  // ════════════════════════════════════════════

  sectionH('Quick Troubleshooting');

  smallTable(
    ['Problem', 'Likely Cause', 'Fix'],
    [
      ['Website not showing changes', 'Cache', 'Press Ctrl+F5 or wait 2 min'],
      ['Page shows error / blank', 'Missing comma/bracket', 'Check your edit - did you delete a , or }?'],
      ['Images not loading', 'Wrong filename', 'Filename must match exactly (case matters!)'],
      ['Mobile layout looks weird', 'Broke a component', 'Revert last change and WhatsApp me'],
      ['Form not sending emails', 'Formspree issue', 'Check Formspree account or WhatsApp me'],
      ['WhatsApp button not working', 'Wrong format', 'No + or spaces in the number'],
      ['Social links not working', 'Wrong URL', 'URL must start with https://'],
      ['Changes not appearing', 'Deployment delay', 'Wait 2 minutes, then refresh'],
    ],
    [50, 42, 52]
  );

  spacer(4);
  subH('How to UNDO a Change (If Something Breaks)');
  body('1. Go to your GitHub repository', 8, 2);
  body('2. Click on the file you changed', 8, 2);
  body('3. Click "History" (top-right)', 8, 2);
  body('4. Find the version before your change', 8, 2);
  body('5. Click <> to view that version', 8, 2);
  body('6. Copy the content', 8, 2);
  body('7. Go back to the file, click pencil icon', 8, 2);
  body('8. Paste the old content', 8, 2);
  body('9. Click "Commit changes"', 8, 2);
  body('10. You are back to the working version', 8, 3);
  box([
    `Still broken? WhatsApp me. I will fix it within 4 hours (free for first 30 days).`,
  ], C.light, 4, 8);

  // ════════════════════════════════════════════
  // NEED HELP?
  // ════════════════════════════════════════════

  sectionH('Need Help?');

  subH('Contact Your Developer');
  smallTable(
    ['', 'Details'],
    [
      ['Name', data.yourName],
      ['WhatsApp', BOSS_PHONE],
      ['Email', BOSS_EMAIL],
      ['Portfolio', 'https://sanju-hardy-portfolio.vercel.app/'],
    ],
    [35, 110]
  );

  spacer(4);
  subH('Response Times');
  smallTable(
    ['Issue Type', 'Response Time'],
    [
      ['Critical (website down, cannot book patients)', '4 hours'],
      ['Normal (change request, question)', '24 hours'],
      ['Low (suggestion, future update)', '48 hours'],
    ],
    [70, 70]
  );

  spacer(4);
  subH('Support Period');
  smallTable(
    ['Period', 'Cost'],
    [
      [`First ${data.supportPeriod} after launch`, 'Free'],
      ['After 30 days', 'Rs. 500/hour'],
    ],
    [70, 70]
  );

  spacer(4);
  subH('How to Request Support');
  body('1. WhatsApp me at ' + BOSS_PHONE, 8, 2);
  body('2. Tell me:', 8, 2);
  bullet([
    `Your name: Dr. ${data.doctorName}`,
    `Clinic: ${data.clinicName}`,
    'What you need help with',
    'Screenshot of the issue (if applicable)',
  ], 8, 2);
  body('3. I will respond within the time shown above', 8, 4);

  // ════════════════════════════════════════════
  // INDEPENDENCE CERTIFICATE
  // ════════════════════════════════════════════

  checkPage(80);

  setColor(C.primary);
  doc.roundedRect(ML + 2, y, CW - 4, 3, 2, 2, 'F');
  y += 14;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  setTextColor(C.primary);
  doc.text('INDEPENDENCE CERTIFICATE', W / 2, y, { align: 'center' });
  y += 10;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  setTextColor(C.mid);
  doc.text('This certifies that', W / 2, y, { align: 'center' });
  y += 9;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  setTextColor(C.dark);
  doc.text(`Dr. ${data.doctorName}`, W / 2, y, { align: 'center' });
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setTextColor(C.mid);
  doc.text(data.clinicName, W / 2, y, { align: 'center' });
  doc.text(`${data.city}, Tamil Nadu`, W / 2, y + 5, { align: 'center' });
  y += 8;

  setColor(C.surface);
  doc.roundedRect(ML + 6, y, CW - 12, 50, 3, 3, 'F');

  let certY = y + 8;
  const certItems = [
    'Change phone number, address, email yourself - free',
    'Update doctor profiles, services, reviews anytime',
    'Modify homepage text, stats, and images',
    'Publish changes live in under 2 minutes',
    `Save Rs. ${totalSavings.toLocaleString('en-IN')} every year`,
    'Truly own and control your own website',
  ];
  certItems.forEach((item) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setTextColor(C.dark);
    doc.text('\u2022 ' + item, ML + 14, certY);
    certY += 7;
  });

  y += 58;

  sectionH('What This Means For You');

  smallTable(
    ['Before This Guide', 'After This Guide'],
    [
      ['Need to call someone to change phone', 'Change it yourself in 30 seconds'],
      ['Pay Rs. 500-2,000 for every small update', 'All updates are now FREE'],
      ['Wait 24-48 hours for changes', 'Changes go live in 1-2 minutes'],
      ['Dependent on freelancers and agencies', 'You are in complete control'],
      ['Lose Rs. 10,000-15,000/year on updates', 'That money stays in YOUR pocket'],
    ],
    [67, 77]
  );

  box([
    `Congratulations. You are now in the top 5% of clinic owners who truly own and control their own website.`,
  ], [220, 252, 231], 4, 8.5);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  setTextColor(C.mid);
  doc.text('Your website is now your 24/7 receptionist - answering questions,', W / 2, y, { align: 'center' });
  y += 5;
  doc.text('showing services, taking bookings while you sleep.', W / 2, y, { align: 'center' });
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Treat it like a member of your team. Update it regularly.', W / 2, y, { align: 'center' });
  y += 4;
  doc.text('The more you feed it, the more patients it brings you.', W / 2, y, { align: 'center' });
  y += 10;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  setTextColor(C.primary);
  doc.text(`"The best investment is in tools that set you free."`, W / 2, y, { align: 'center' });
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  setTextColor(C.mid);
  doc.text(`- ${data.yourName}`, W / 2, y, { align: 'center' });
  y += 10;

  setColor(C.primary);
  doc.roundedRect(ML + 2, y, CW - 4, 16, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setTextColor(C.white);
  doc.text(`Proudly built for ${data.clinicName}`, W / 2, y + 6, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  setTextColor([200, 210, 255]);
  doc.text(`${data.yourName}  |  ${BOSS_PHONE}  |  ${BOSS_EMAIL}`, W / 2, y + 12, { align: 'center' });

  y += 24;

  // Document info footer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  setTextColor(C.mid);
  doc.text(`Document: CLIENT-GUIDE.md  |  Created for: Dr. ${data.doctorName} - ${data.clinicName}  |  Date: ${data.date}  |  Version: 1.0  |  Confidential`, W / 2, y, { align: 'center' });
  y += 5;
  doc.text('End of Guide - You have got this, Dr. ' + data.doctorName + '!', W / 2, y, { align: 'center' });

  // Final footer
  footer();

  return doc;
};
