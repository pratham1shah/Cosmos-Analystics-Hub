
import { GoogleGenAI } from "@google/genai";
import { AgencyStats, LaunchData } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const fetchLatestSpaceNews = async () => {
  const model = 'gemini-3-flash-preview';
  
  const prompt = `
    Provide a detailed briefing on the 4 most significant upcoming space launches and technological advancements in space ventures for late 2024 and 2025.
    Include updates on specific rocket models like SpaceX Starship, Blue Origin Vulcan/New Glenn, and NASA's SLS/Artemis.
    Focus on technological breakthroughs (engines, reusability, life support).
    
    Format the response as a list of items, each with a 'title', 'summary', and 'date'.
    I will extract the URLs from your grounding metadata.
  `;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        temperature: 0.2,
      },
    });

    const text = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Extract unique URLs from grounding chunks
    const sources = groundingChunks
      .map((chunk: any) => chunk.web)
      .filter((web: any) => web && web.uri)
      .map((web: any) => ({ title: web.title, url: web.uri }));

    // Remove duplicate URLs
    const uniqueSources = Array.from(new Map(sources.map((s: any) => [s.url, s])).values());

    return {
      content: text,
      sources: uniqueSources
    };
  } catch (error) {
    console.error("News Fetch Error:", error);
    return { content: "Unable to reach the deep space network for news updates.", sources: [] };
  }
};

export const analyzeAgencyTrends = async (agency: string, stats: AgencyStats, history: LaunchData[]) => {
  const model = 'gemini-3-flash-preview';
  
  const agencyHistory = agency === 'All' 
    ? history 
    : history.filter(h => h.agency === agency);
  
  const last5Years = agencyHistory.filter(h => h.year >= 2020);
  const fiveYearLaunches = last5Years.reduce((sum, h) => sum + h.launches, 0);
  const fiveYearSuccess = last5Years.reduce((sum, h) => sum + h.success, 0);
  const fiveYearRate = fiveYearLaunches ? ((fiveYearSuccess / fiveYearLaunches) * 100).toFixed(1) : "0";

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
