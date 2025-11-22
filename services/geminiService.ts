import { GoogleGenAI, Type } from "@google/genai";
import { Emotion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeEmotionFromText = async (text: string): Promise<Emotion> => {
  if (!text || text.trim().length < 2) return Emotion.Neutral;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the following text and classify it into exactly one of these emotions: 
      neutral, anger, joy, sad, fear, disgust, embarrassment, anxiety, ennui, envy, sarcasm, burnout.
      
      Text: "${text}"
      
      Return ONLY the JSON object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            emotion: {
              type: Type.STRING,
              enum: [
                "neutral", "anger", "joy", "sad", "fear", "disgust", 
                "embarrassment", "anxiety", "ennui", "envy", "sarcasm", "burnout"
              ]
            }
          }
        }
      }
    });

    const json = JSON.parse(response.text || "{}");
    // Map string back to Enum (simple cast if names match)
    return json.emotion as Emotion;

  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return Emotion.Neutral;
  }
};

export const getMentalWealthTips = async (recentEmotions: Emotion[]): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Based on these recent emotions: ${recentEmotions.join(', ')}, give me 3 short, actionable mental wealth tips.`,
       config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
       }
    });
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return ["Take a deep breath.", "Drink some water.", "Step outside for a moment."];
  }
};