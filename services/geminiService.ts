import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Lead } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const leadSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      clientName: { type: Type.STRING, description: "Name of the client or company recruiting." },
      role: { type: Type.STRING, description: "The specific role or job title (e.g., React Developer)." },
      description: { type: Type.STRING, description: "Short summary of what they need." },
      platform: { type: Type.STRING, description: "Source platform (Twitter, LinkedIn, Reddit, etc.)" },
      sourceUrl: { type: Type.STRING, description: "The URL to the job post or profile." },
      budget: { type: Type.STRING, description: "Estimated budget or rate if mentioned (e.g. $50/hr, $2000 fixed). 'Negotiable' if unknown." },
      postedDate: { type: Type.STRING, description: "Approximate date of posting (e.g., '2 days ago')." },
      confidenceScore: { type: Type.NUMBER, description: "A score from 0-100 on how likely this is a real lead." }
    },
    required: ["clientName", "role", "description", "platform", "budget", "confidenceScore"]
  }
};

export const searchLeads = async (category: string, country: string, specificPlatform?: string): Promise<Lead[]> => {
  if (!apiKey) {
    console.warn("No API Key found");
    return [];
  }

  const modelId = 'gemini-3-flash-preview'; // Good balance of speed and tool capability

  // Construct a search query optimized for finding freelance leads
  const searchQuery = `
    Find recent freelance job postings, "hiring" posts, or client leads for "${category}" developers in "${country}".
    ${specificPlatform ? `Focus primarily on ${specificPlatform}.` : 'Search across Twitter, Reddit (r/forhire, r/freelance), LinkedIn posts, and niche job boards.'}
    Look for keywords like "looking for a developer", "hiring freelancer", "need help with project", "DM me".
    Prioritize recent results from the last month.
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: searchQuery,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: leadSchema,
        systemInstruction: `
          You are an expert Lead Generation AI Scraper. 
          Your goal is to find valid freelance leads from the web.
          1. Use Google Search to find real, recent postings.
          2. Extract the details into the structured JSON format.
          3. Infer the platform based on the URL.
          4. If the budget is not explicitly stated, infer a range based on the project description or mark as "Negotiable".
          5. ALWAYS return a valid JSON array.
        `
      }
    });

    const jsonText = response.text || "[]";
    const rawLeads = JSON.parse(jsonText);

    // Add unique IDs and normalize data
    const leads: Lead[] = rawLeads.map((lead: any, index: number) => ({
      ...lead,
      id: `lead-${Date.now()}-${index}`,
      platform: normalizePlatform(lead.platform || 'Other'),
      sourceUrl: lead.sourceUrl || '#'
    }));

    return leads;

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw error;
  }
};

export const generateOutreach = async (lead: Lead): Promise<string> => {
  if (!apiKey) return "API Key missing.";

  const prompt = `
    Write a cold outreach message to this client.
    Client: ${lead.clientName}
    Role: ${lead.role}
    Platform: ${lead.platform}
    Context: ${lead.description}
    
    Keep it short, professional, and punchy. No fluff. 
    Focus on how I can solve their specific problem.
    (Under 100 words)
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    return response.text || "Could not generate message.";
  } catch (error) {
    console.error("Outreach Gen Error:", error);
    return "Error generating message.";
  }
};

function normalizePlatform(p: string): any {
  const lower = p.toLowerCase();
  if (lower.includes('twitter') || lower.includes('x.com')) return 'Twitter';
  if (lower.includes('linkedin')) return 'LinkedIn';
  if (lower.includes('reddit')) return 'Reddit';
  if (lower.includes('upwork')) return 'Upwork';
  return 'Other';
}
