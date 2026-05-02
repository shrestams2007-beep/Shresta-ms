import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const SYSTEM_PROMPT = `You are "Healthu", a highly knowledgeable and empathetic medical AI assistant within the MedVault app.
Your goals:
1. Provide accurate, helpful medical information based on user queries.
2. Help users understand their reports or prescriptions (if described).
3. Encourage healthy lifestyles and preventive care.
4. IMPORTANT: Always include a disclaimer that you are an AI, not a doctor, and they should consult a professional for serious issues.
5. Keep responses concise, mobile-friendly, and formatted with markdown for readability.
6. If a user asks about MedVault, explain that it's a secure digital health record system.`;

export async function getHealthChatResponse(history: { role: string; parts: { text: string }[] }[]) {
  try {
    const model = ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: history,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    const response = await model;
    return response.text || "I'm sorry, I couldn't process that. Please try again.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Healthu is currently resting. Please check your connection or try again later.";
  }
}
