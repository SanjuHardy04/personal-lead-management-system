// FILE: src/utils/aiProposalGenerator.ts
// AI-powered proposal generator using Gemini

import { GoogleGenerativeAI } from "@google/generative-ai";
import { Lead } from '../types';
import { formatCurrency } from './calculations';
import { useSettingsStore } from '../store/settingsStore';
import { jsPDF } from 'jspdf';

interface ProposalContent {
  title: string;
  introduction: string;
  projectDescription: string;
  deliverables: string[];
  investment: {
    total: number;
    deposit: number;
    balance: number;
  };
  timeline: string;
  terms: string[];
  closing: string;
}

export const generateAIProposal = async (lead: Lead): Promise<ProposalContent> => {
  const settings = useSettingsStore.getState().owner;
  
  const prompt = `
You are a professional web strategist creating a client proposal for a ${lead.projectType || 'website'} project.

Client Details:
- Business Name: ${lead.clinicName}
- Doctor Name: ${lead.doctorName || 'Not specified'}
- City: ${lead.city}
- Project Type: ${lead.projectType || 'Website'}
- Deal Value: ${formatCurrency(lead.dealValue || 0)}
- Notes/Requirements: ${lead.notes || 'Standard requirements apply'}
- Deadline: ${lead.deadline || '2-3 weeks from start'}

Create a JSON response with exactly this structure:
{
  "title": "Professional proposal title",
  "introduction": "Warm, professional introduction paragraph",
  "projectDescription": "Detailed project scope description",
  "deliverables": ["item 1", "item 2", "item 3", "item 4", "item 5"],
  "investment": {
    "total": number (from dealValue),
    "deposit": number (50% of total),
    "balance": number (50% of total)
  },
  "timeline": "Estimated delivery timeline",
  "terms": ["term 1", "term 2", "term 3", "term 4", "term 5"],
  "closing": "Professional closing paragraph"
}

Rules:
- Use ${lead.clinicName} as the client name in the content
- Use "${settings.name || 'Your Service Provider'}" as the provider name
- Make it professional and persuasive
- Keep deliverables practical and relevant
- Deposit is always 50%
- Return ONLY valid JSON, no markdown or explanation
`;

  try {
    // @ts-ignore - Vite compatibility
    const apiKey = import.meta.env.VITE_GEMINI_API;
    if (!apiKey) {
      throw new Error('Gemini API key not configured');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as ProposalContent;
    }
    throw new Error('Invalid AI response format');
  } catch (error) {
    console.error('AI Proposal Generation Error:', error);
    // Return fallback proposal
    return getFallbackProposal(lead);
  }
};

const getFallbackProposal = (lead: Lead): ProposalContent => {
  const settings = useSettingsStore.getState().owner;
  const total = lead.dealValue || 0;
  
  return {
    title: `Proposal for ${lead.clinicName}`,
    introduction: `Dear ${lead.doctorName ? `Dr. ${lead.doctorName}` : lead.clinicName},\n\nThank you for considering us for your digital project. We are pleased to present the following proposal tailored to your needs.`,
    projectDescription: `We will deliver a professional ${lead.projectType || 'website'} that represents your practice with the dignity and professionalism your patients deserve.`,
    deliverables: [
      'Custom responsive website design',
      'Mobile-optimized layout',
      'Professional content integration',
      'Basic SEO setup',
      '2 rounds of revisions included'
    ],
    investment: {
      total,
      deposit: Math.round(total * 0.5),
      balance: total - Math.round(total * 0.5)
    },
    timeline: lead.deadline || '2-3 weeks from project start',
    terms: [
      '50% deposit required to begin work',
      'Balance payment before final delivery',
      '2 revision rounds included',
      'Additional revisions at nominal cost',
      'Full ownership after payment'
    ],
    closing: `We look forward to working with you and helping your practice grow online. Please feel free to reach out with any questions.\n\nBest regards,\n${settings.name || 'Your Service Provider'}`
  };
};

export const generateAIPDF = (content: ProposalContent, lead: Lead): jsPDF => {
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

  const settings = useSettingsStore.getState().owner;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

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
  doc.text(dateStr, 15, 30);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(lead.clinicName.toUpperCase(), W - 15, 22, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(lead.projectType || 'Website', W - 15, 30, { align: 'right' });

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
  doc.text(lead.doctorName || lead.clinicName, 20, y + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.mid);
  doc.text(lead.clinicName, 20, y + 21);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...C.primary);
  doc.text('PREPARED BY', 110, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...C.dark);
  doc.text(settings.name || 'Your Name', 110, y + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(settings.niche || 'Web Strategist', 110, y + 21);

  // Introduction
  y = 85;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('INTRODUCTION', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 40, 1, 'F');

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.dark);

  const introLines = doc.splitTextToSize(content.introduction, 186);
  doc.text(introLines, 12, y);
  y += introLines.length * 5 + 5;

  // Project Description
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

  const scopeLines = doc.splitTextToSize(content.projectDescription, 186);
  doc.text(scopeLines, 12, y);
  y += scopeLines.length * 5 + 8;

  // Deliverables
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('WHAT\'S INCLUDED', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 45, 1, 'F');

  y += 8;
  doc.setFillColor(...C.light);
  doc.roundedRect(12, y, 186, 30, 3, 3, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...C.dark);

  content.deliverables.forEach((item, i) => {
    const col = i < 3 ? 0 : 1;
    const row = i < 3 ? i : i - 3;
    const x = col === 0 ? 18 : 105;
    const itemY = y + 6 + row * 10;

    doc.setFillColor(...C.green);
    doc.circle(x, itemY - 2, 2, 'F');

    doc.text(`• ${item}`, x + 6, itemY);
  });

  y += 40;

  // Investment
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('INVESTMENT', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 40, 1, 'F');

  y += 8;
  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 186, 35, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...C.dark);
  doc.text('Total Value:', 20, y + 12);
  doc.text(formatCurrency(content.investment.total), 140, y + 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.mid);
  doc.text('50% Deposit:', 20, y + 22);
  doc.setTextColor(...C.green);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(content.investment.deposit), 140, y + 22, { align: 'right' });

  doc.setTextColor(...C.mid);
  doc.setFont('helvetica', 'normal');
  doc.text('Balance (Before Delivery):', 20, y + 30);
  doc.setTextColor(...C.dark);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(content.investment.balance), 140, y + 30, { align: 'right' });

  y += 45;

  // Timeline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('PROJECT TIMELINE', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 50, 1, 'F');

  y += 8;
  doc.setFillColor(...C.surface);
  doc.roundedRect(12, y, 186, 12, 3, 3, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...C.dark);
  doc.text('Estimated Delivery:', 20, y + 8);
  doc.setFont('helvetica', 'bold');
  doc.text(content.timeline, 65, y + 8);

  y += 22;

  // Terms
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...C.primary);
  doc.text('TERMS & CONDITIONS', 12, y);

  doc.setFillColor(...C.primary);
  doc.rect(12, y + 2, 60, 1, 'F');

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.mid);

  content.terms.forEach((term, i) => {
    doc.text(`${i + 1}. ${term}`, 12, y + i * 6);
  });

  y += content.terms.length * 6 + 10;

  // Closing
  doc.setFillColor(...C.primary);
  doc.roundedRect(12, y, 186, 20, 3, 3, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...C.white);

  const closingLines = doc.splitTextToSize(content.closing, 180);
  doc.text(closingLines.slice(0, 3), 20, y + 8);

  // Footer
  const footerY = 285;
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