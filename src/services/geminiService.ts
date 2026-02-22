import { GoogleGenAI, Type } from "@google/genai";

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
        systemInstruction: "You are TrendPulse, a highly accurate research assistant. Use Google Search to provide up-to-date information. Always cite your sources. Be concise but thorough. Use Markdown for formatting.",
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

export async function getRelatedTopics(researchText: string): Promise<string[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on the following research summary, suggest 3-4 interesting follow-up research questions or related topics: \n\n ${researchText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        systemInstruction: "You are a research assistant. Suggest follow-up questions that would deepen the user's understanding of the topic.",
      }
    });
    
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Related topics error:", error);
    return [];
  }
}

export async function getTrendingTopics(): Promise<string[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate 5 diverse and interesting research topics that are currently trending or significant in 2026 across technology, science, culture, and global events.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        systemInstruction: "Suggest timely and intellectually stimulating research topics.",
      }
    });
    
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Trending topics error:", error);
    return [];
  }
}
