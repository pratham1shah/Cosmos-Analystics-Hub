
import { GoogleGenAI } from "@google/genai";
import { AgencyStats, LaunchData } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeAgencyTrends = async (agency: string, stats: AgencyStats, history: LaunchData[]) => {
  const model = 'gemini-3-flash-preview';
  
  const recentHistory = history.filter(h => h.agency === agency).slice(-10);
  const dataSummary = JSON.stringify(recentHistory.map(h => ({ y: h.year, l: h.launches, s: h.success })));

  const prompt = `
    You are a specialized space exploration data scientist. Analyze the performance of ${agency}.
    Metrics:
    - Total Launches: ${stats.totalLaunches}
    - Success Rate: ${stats.successRate}%
    - Peak Launch Year: ${stats.peakYear}
    - Recent Decade Trend: ${dataSummary}

    Provide a sophisticated 3-sentence summary of their strategic evolution, technical reliability, and historical significance. 
    Avoid generic praise; focus on data-driven observations about their trajectory.
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "The analytical module is currently offline. Please check your celestial connection.";
  }
};

export const chatWithHistorian = async (query: string, context: string) => {
  const model = 'gemini-3-flash-preview';
  const prompt = `
    Context: You are a "Cosmic Historian" integrated into a data dashboard. 
    The dashboard shows space launch data from 1960 to 2024 for NASA, SpaceX, Roscosmos, etc.
    Current View Summary: ${context}
    
    User Query: ${query}
    
    Instruction: Answer concisely (max 60 words). Use a professional, slightly futuristic tone.
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    return "Error retrieving historical records.";
  }
};
