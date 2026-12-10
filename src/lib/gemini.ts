import { GoogleGenAI } from "@google/genai";
import { isGeminiConfigured } from "@/lib/env";

export const GEMINI_DEFAULT_MODEL = "gemini-2.5-flash";

let geminiClient: GoogleGenAI | null = null;

/**
 * Returns a singleton GoogleGenAI client for server-side inference,
 * or null if GEMINI_API_KEY is not configured.
 */
export function getGeminiClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) {
    return null;
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY!.trim(),
    });
  }

  return geminiClient;
}
