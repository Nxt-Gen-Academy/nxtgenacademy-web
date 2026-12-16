import { prisma } from "@/lib/prisma";
import {
  CHAT_PROMPT_VERSION,
  type GeminiErrorCategory,
} from "./gemini-client";

export const MAX_REQUESTS_PER_MINUTE = 10;
export const MAX_CHAT_TURNS_PER_DAY = 25;
export const MAX_TTS_REQUESTS_PER_MINUTE = 20;
export const MAX_TTS_REQUESTS_PER_DAY = 80;

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; reason: string; retryAfterSeconds: number };

async function checkUserUsageLimit(input: {
  userId: string;
  requestType: string;
  maxPerMinute: number;
  maxPerDay: number;
  label: string;
}): Promise<RateLimitResult> {
  const now = Date.now();
  const oneMinuteAgo = new Date(now - 60_000);
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const [recentCount, dailyCount] = await Promise.all([
    prisma.userAiUsage.count({
      where: {
        userId: input.userId,
        requestType: input.requestType,
        createdAt: { gte: oneMinuteAgo },
      },
    }),
    prisma.userAiUsage.count({
      where: {
        userId: input.userId,
        requestType: input.requestType,
        createdAt: { gte: startOfDay },
      },
    }),
  ]);

  if (recentCount >= input.maxPerMinute) {
    return {
      allowed: false,
      reason: `Rate limit reached (${input.maxPerMinute} ${input.label} per minute). Please wait a moment and try again.`,
      retryAfterSeconds: 60,
    };
  }

  if (dailyCount >= input.maxPerDay) {
    return {
      allowed: false,
      reason: `Daily ${input.label} limit reached (${input.maxPerDay} per day). Your quota resets at 00:00 UTC.`,
      retryAfterSeconds: 3600,
    };
  }

  return { allowed: true };
}

export async function checkUserChatRateLimit(
  userId: string
): Promise<RateLimitResult> {
  return checkUserUsageLimit({
    userId,
    requestType: "chat",
    maxPerMinute: MAX_REQUESTS_PER_MINUTE,
    maxPerDay: MAX_CHAT_TURNS_PER_DAY,
    label: "messages",
  });
}

export async function checkUserTtsRateLimit(
  userId: string
): Promise<RateLimitResult> {
  return checkUserUsageLimit({
    userId,
    requestType: "tts",
    maxPerMinute: MAX_TTS_REQUESTS_PER_MINUTE,
    maxPerDay: MAX_TTS_REQUESTS_PER_DAY,
    label: "voice playbacks",
  });
}

export async function getUserDailyChatQuota(userId: string): Promise<{
  used: number;
  limit: number;
  remaining: number;
  resetAt: string;
}> {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  const resetAt = new Date(startOfDay.getTime() + 86_400_000).toISOString();

  const used = await prisma.userAiUsage.count({
    where: {
      userId,
      requestType: "chat",
      createdAt: { gte: startOfDay },
    },
  });

  return {
    used,
    limit: MAX_CHAT_TURNS_PER_DAY,
    remaining: Math.max(0, MAX_CHAT_TURNS_PER_DAY - used),
    resetAt,
  };
}

export async function recordAiUsage(input: {
  userId: string;
  sessionId?: string | null;
  requestType: "chat" | "summary" | "tts";
  modelId: string;
  inputTokens?: number | null;
  outputTokens?: number | null;
  cachedTokens?: number | null;
  latencyMs: number;
  success: boolean;
  errorCategory?: GeminiErrorCategory | string | null;
}) {
  try {
    await prisma.userAiUsage.create({
      data: {
        userId: input.userId,
        sessionId: input.sessionId ?? null,
        requestType: input.requestType,
        modelId: input.modelId,
        promptVersion: CHAT_PROMPT_VERSION,
        inputTokens: input.inputTokens ?? null,
        outputTokens: input.outputTokens ?? null,
        cachedTokens: input.cachedTokens ?? null,
        latencyMs: Math.max(0, Math.round(input.latencyMs)),
        success: input.success,
        errorCategory: input.errorCategory ?? null,
      },
    });
  } catch (err) {
    console.error("[AI Usage] Failed to record usage:", err);
  }
}
