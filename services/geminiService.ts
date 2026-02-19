
import { GoogleGenAI } from "@google/genai";
import { AgencyStats, LaunchData } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeAgencyTrends = async (agency: string, stats: AgencyStats, history: LaunchData[]) => {
  const model = 'gemini-3-flash-preview';
  
  // Filter for agency-specific history
  const agencyHistory = agency === 'All' 
    ? history 
    : history.filter(h => h.agency === agency);
  
  // Specifically isolate and aggregate the last 5 years (2020-2024)
  const last5Years = agencyHistory.filter(h => h.year >= 2020);
  const fiveYearLaunches = last5Years.reduce((sum, h) => sum + h.launches, 0);
  const fiveYearSuccess = last5Years.reduce((sum, h) => sum + h.success, 0);
  const fiveYearRate = fiveYearLaunches ? ((fiveYearSuccess / fiveYearLaunches) * 100).toFixed(1) : "0";

  // Summarize the 5-year annual trajectory for the prompt
  const annualTrend = last5Years.reduce((acc: any, h) => {
    acc[h.year] = (acc[h.year] || 0) + h.launches;
    return acc;
  }, {});

  const prompt = `
    You are a specialized space exploration data scientist. Analyze the performance of ${agency === 'All' ? 'the Global Space Sector' : agency}.
    
    HISTORICAL CONTEXT:
    - Total Lifetime Launches: ${stats.totalLaunches}
    - Historical Success Rate: ${stats.successRate}%
    - Peak Launch Year (Historically): ${stats.peakYear}
    
    RECENT 5-YEAR HIGH-RESOLUTION DATA (2020-2024):
    - 5-Year Total Volume: ${fiveYearLaunches} launches
    - 5-Year Success Rate: ${fiveYearRate}%
    - Annual Launch Count (2020-2024): ${JSON.stringify(annualTrend)}

    INSTRUCTION:
    Provide a sophisticated 3-sentence summary of the trajectory.
    1. Contrast the recent 5-year performance (2020-2024) against their long-term historical norm.
    2. Identify the specific technical or strategic momentum shift visible in the 2020-2024 data points.
    3. Forecast the operational outlook for the 2030s based on these recent metrics.
    
    Tone: Professional, data-driven, and objective. Avoid flowery language.
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.75,
        topP: 0.95,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Analysis failed to stabilize. Please verify the celestial data stream and try again.";
  }
};

export const chatWithHistorian = async (query: string, context: string) => {
  const model = 'gemini-3-flash-preview';
  const prompt = `
    Context: You are a "Cosmic Historian" integrated into a data dashboard. 
    The dashboard shows space launch data from 1960 to 2024.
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
