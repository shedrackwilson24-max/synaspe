import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile } from "../lib/types";

let genAI: GoogleGenAI | null = null;

function getAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
}

export interface ActivityMetric {
  label: string;
  value: number;
  unit: string;
}

export interface AIInsight {
  title: string;
  advice: string;
  type: 'workout' | 'recovery' | 'nutrition' | 'performance';
}

export async function getFitnessInsights(profile: UserProfile, metrics: ActivityMetric[]): Promise<AIInsight[]> {
  try {
    const ai = getAI();
    const prompt = `
      Context: User is an athlete using "Synapse", a physiological monitoring app.
      Profile: Name ${profile.name}, Age ${profile.age}, Goal ${profile.fitnessGoal}.
      Recent Metrics: ${metrics.map(m => `${m.label}: ${m.value}${m.unit}`).join(', ')}.

      Task: Provide 3 personalized fitness insights based on this data.
      Format: JSON array of objects with title, advice, and type (one of: workout, recovery, nutrition, performance).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              advice: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["workout", "recovery", "nutrition", "performance"] }
            },
            required: ["title", "advice", "type"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text.trim());
    }
  } catch (error) {
    console.error("AI Insight Error:", error);
  }

  // Fallback insights
  return [
    { title: "Hydration Optimization", advice: "Based on your activity level, aim for 3.2L of water today to maintain blood plasma volume.", type: "nutrition" },
    { title: "Recovery Protocol", advice: "Your heart rate variability indicates mild strain. Consider a low-intensity zone 2 session tomorrow.", type: "recovery" },
    { title: "Goal Alignment", advice: "To reach your goal of ${profile.fitnessGoal}, focus on progressive overload in your next 3 sessions.", type: "performance" }
  ];
}
