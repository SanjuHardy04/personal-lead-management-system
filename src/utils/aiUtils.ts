import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * AI Lead Intelligence Utility using Gemini
 */

// AI variables will be safely initialized on demand to prevent module-load crashes.

export type LeadScore = 'Hot' | 'Medium' | 'Cold';

export interface AIScoringResult {
  score: LeadScore;
  reason: string;
  suggestion: string;
}

/**
 * Analyzes lead notes/description to assign a conversion probability score.
 */
export async function analyzeLead(notes: string): Promise<AIScoringResult> {
  if (!notes || notes.length < 10) {
    return { 
      score: 'Medium', 
      reason: 'Insufficient data for AI analysis.', 
      suggestion: 'Collect more details about project scope and urgency.' 
    };
  }

  const prompt = `
    Analyze this potential business lead description and return a JSON object with:
    1. "score": "Hot", "Medium", or "Cold" based on conversion probability (High budget, urgency, and clear requirements = Hot).
    2. "reason": A brief explanation of the score.
    3. "suggestion": A one-sentence next step for the sales manager.

    Lead Description: "${notes}"

    JSON Output Format:
    {
      "score": "Hot",
      "reason": "...",
      "suggestion": "..."
    }
  `;

  try {
    // @ts-ignore - Vite compatibility
    const apiKey = import.meta.env.VITE_GEMINI_API;
    if (!apiKey) {
      console.warn('Gemini API key not configured');
      return { 
        score: 'Medium', 
        reason: 'AI scoring unavailable.', 
        suggestion: 'Configure Gemini API key in environment variables.' 
      };
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AIScoringResult;
    }
    throw new Error('Invalid AI response format');
  } catch (error) {
    console.error('AI Scoring Error:', error);
    return { 
      score: 'Medium', 
      reason: 'AI scoring unavailable.', 
      suggestion: 'Manually review lead details.' 
    };
  }
}
