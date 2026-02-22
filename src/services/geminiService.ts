import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ResearchResult {
  text: string;
  sources: { uri: string; title: string }[];
}

export async function performResearch(query: string): Promise<ResearchResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are TrendPulse, a highly accurate research assistant. Use Google Search to provide up-to-date information. Always cite your sources. Be concise but thorough.",
      },
    });

    const text = response.text || "No response generated.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = chunks
      ? chunks
          .filter((chunk) => chunk.web)
          .map((chunk) => ({
            uri: chunk.web!.uri,
            title: chunk.web!.title,
          }))
      : [];

    return { text, sources };
  } catch (error) {
    console.error("Research error:", error);
    throw error;
  }
}
