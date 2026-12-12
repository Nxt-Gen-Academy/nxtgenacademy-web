import { prisma } from "@/lib/prisma";
import {
  CHAT_PROMPT_VERSION,
  type GeminiErrorCategory,
} from "./gemini-client";

export const MAX_REQUESTS_PER_MINUTE = 10;
export const MAX_CHAT_TURNS_PER_DAY = 25;

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; reason: string; retryAfterSeconds: number };

export async function checkUserChatRateLimit(
  userId: string
): Promise<RateLimitResult> {
  const now = Date.now();
  const oneMinuteAgo = new Date(now - 60_000);
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);

  const [recentCount, dailyCount] = await Promise.all([
    prisma.userAiUsage.count({
      where: {
        userId,
        requestType: "chat",
        createdAt: { gte: oneMinuteAgo },
      },
    }),
    prisma.userAiUsage.count({
      where: {
        userId,
        requestType: "chat",
        createdAt: { gte: startOfDay },
      },
    }),
  ]);

  if (recentCount >= MAX_REQUESTS_PER_MINUTE) {
    return {
      allowed: false,
      reason: `Rate limit reached (${MAX_REQUESTS_PER_MINUTE} messages per minute). Please wait a moment before sending another message.`,
      retryAfterSeconds: 60,
    };
  }

  if (dailyCount >= MAX_CHAT_TURNS_PER_DAY) {
    return {
      allowed: false,
      reason: `Daily AI coach limit reached (${MAX_CHAT_TURNS_PER_DAY} messages per day). Your quota resets at 00:00 UTC.`,
      retryAfterSeconds: 3600,
    };
  }

  return { allowed: true };
}

export async function recordAiUsage(input: {
  userId: string;
  sessionId?: string | null;
  requestType: "chat" | "summary";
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
