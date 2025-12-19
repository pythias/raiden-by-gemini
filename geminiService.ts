
import { GoogleGenAI, Type } from "@google/genai";

// Always initialize with apiKey from process.env.API_KEY directly
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getMissionBriefing(score: number, level: number) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a short, intense military space mission briefing (2-3 sentences) for a pilot in a Raiden-style arcade shooter. The current score is ${score} and the level is ${level}. Mention a fictional enemy fleet name.`,
      config: {
        temperature: 0.8,
        // Removed maxOutputTokens to avoid errors without thinkingBudget for simple text tasks
      }
    });
    return response.text || "Commander, the enemy fleet is approaching. Engage and destroy!";
  } catch (error) {
    console.error("Error fetching mission briefing:", error);
    return "The alien forces are breaking through our defenses. Intercept immediately!";
  }
}

export async function getBossTaunt(bossName: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Write a short, menacing taunt from a giant robotic boss named "${bossName}" in a space shooter. Max 15 words.`,
      config: {
        temperature: 0.9,
      }
    });
    return response.text || "You are but a fly in the gears of our machine!";
  } catch (error) {
    return "Surrender or face annihilation!";
  }
}
