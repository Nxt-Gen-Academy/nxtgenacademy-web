import { GoogleGenAI } from "@google/genai";

export const CHAT_PROMPT_VERSION = "v1";
export const CHAT_MAX_OUTPUT_TOKENS = 600;

export type GeminiErrorCategory =
  | "quota_exhausted"
  | "rate_limit"
  | "unavailable"
  | "provider_error";

export function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("AI provider is not configured. Add GEMINI_API_KEY.");
  }
  return new GoogleGenAI({ apiKey });
}

export function getChatModelCandidates(): string[] {
  const configured =
    process.env.GEMINI_CHAT_MODEL ||
    process.env.GEMINI_MODEL ||
    "gemini-3.5-flash-lite";
  return Array.from(
    new Set([configured, "gemini-3.5-flash-lite", "gemini-3.5-flash"])
  );
}

export function getSummaryModelCandidates(): string[] {
  const configured =
    process.env.GEMINI_SUMMARY_MODEL ||
    process.env.GEMINI_CHAT_MODEL ||
    process.env.GEMINI_MODEL ||
    "gemini-3.5-flash-lite";
  return Array.from(new Set([configured, "gemini-3.5-flash-lite"]));
}

export function getTtsModelCandidates(): string[] {
  const configured =
    process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-lite-tts";
  return Array.from(
    new Set([
      configured,
      "gemini-3.8-flash-lite-tts",
      "gemini-3.8-flash-tts",
      "gemini-2.5-flash-preview-tts",
    ])
  );
}

export function classifyGeminiError(err: unknown): {
  category: GeminiErrorCategory;
  userMessage: string;
} {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();

  if (lower.includes("quota") || lower.includes("resource_exhausted")) {
    return {
      category: "quota_exhausted",
      userMessage:
        "AI coach capacity is temporarily exhausted. Please try again in a little while.",
    };
  }

  if (lower.includes("429") || lower.includes("rate limit")) {
    return {
      category: "rate_limit",
      userMessage:
        "Too many requests to the AI coach right now. Please wait a few seconds and retry.",
    };
  }

  if (lower.includes("503") || lower.includes("unavailable") || lower.includes("404")) {
    return {
      category: "unavailable",
      userMessage:
        "The AI coach model is temporarily unavailable. Please try again shortly.",
    };
  }

  return {
    category: "provider_error",
    userMessage:
      "Unable to generate a response right now. Please retry in a moment.",
  };
}
