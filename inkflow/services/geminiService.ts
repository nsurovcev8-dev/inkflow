
import { GoogleGenAI } from "@google/genai";
import { Language } from "../translations";

// Initialize the GoogleGenAI client with the API key from environment variables
// Ensure this variable is set in your Vercel/Cloud environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a polite and professional tattoo inquiry rejection message.
 */
export const generateDeclineMessage = async (reason: string, artistName: string, lang: Language): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a polite and professional tattoo inquiry rejection message for a client in ${lang === 'ru' ? 'Russian' : 'English'}. 
      The artist is ${artistName}. The reason is: ${reason}. Keep it short, professional, and supportive. Use a human tone.`,
    });
    return response.text?.trim() || (lang === 'ru' ? "К сожалению, я не могу принять этот проект." : "I'm sorry, I cannot take this project.");
  } catch (error) {
    console.error("Gemini Error (Decline Message):", error);
    return lang === 'ru' ? "К сожалению, я не могу принять этот проект." : "I'm sorry, I cannot take this project.";
  }
};

/**
 * Analyzes a tattoo description to extract style and complexity suggestions in JSON format.
 */
export const analyzeTattooDescription = async (desc: string, lang: Language): Promise<any> => {
  if (!desc || desc.length < 5) return null;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyze this tattoo inquiry: "${desc}". 
      Suggest:
      1. style (e.g., Traditional, Realism, Blackwork)
      2. complexity (Simple, Medium, High)
      3. a short suggestion for the artist.
      
      Format as strictly valid JSON. Labels and values should be in ${lang === 'ru' ? 'Russian' : 'English'}.`,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) return null;
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Return safe fallback
    return {
      style: lang === 'ru' ? "Не определен" : "Undetermined",
      complexity: lang === 'ru' ? "Средняя" : "Medium",
      suggestion: lang === 'ru' ? "Требуется уточнение деталей у клиента." : "Further clarification needed from the client."
    };
  }
};
