import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-4-hydrogen";

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY ?? "";
  return Boolean(key) && !key.includes("your-gemini-api-key");
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes("your-gemini-api-key")) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add a valid key to .env.local to use AI features."
    );
  }
  return new GoogleGenAI({ apiKey });
}

export function parseJsonOutput<T>(rawText: string | null | undefined): T {
  if (!rawText) {
    throw new Error("Gemini returned an empty response.");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "");
  return JSON.parse(cleaned) as T;
}
