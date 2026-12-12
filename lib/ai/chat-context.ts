import { prisma } from "@/lib/prisma";
import type { CareerReport } from "./report-schema";
import {
  buildChatSystemPrompt,
  ROLLING_SUMMARY_SYSTEM_PROMPT,
} from "./chat-prompts";
import {
  createGeminiClient,
  getSummaryModelCandidates,
} from "./gemini-client";
import { recordAiUsage } from "./rate-limit";

export const MAX_RECENT_MESSAGES = 8;
export const MAX_RECENT_CONTEXT_CHARS = 8000;
export const SUMMARY_TRIGGER_THRESHOLD = 8;
export const SUMMARY_MAX_OUTPUT_TOKENS = 350;

export interface CompactAssessmentProfile {
  targetRole: string;
  currentRole: string;
  industry: string;
  education: string;
  experienceYears: number;
  weeklyHours: number;
  timelineMonths: number;
  skills: string[];
  readinessScore: number | null;
  topCareerMatches: Array<{ role: string; fitScore: number }>;
  topSkillGaps: Array<{ skill: string; priority: string }>;
  roadmapPhases: Array<{ phaseNumber: number; phase: string; timeframe: string }>;
  nextActions: string[];
}

export interface SelectiveRoadmapPhase {
  phaseNumber: number;
  phase: string;
  timeframe: string;
  objectives: string[];
  deliverables: string[];
}

interface AssessmentWithReports {
  education: string;
  experienceYears: number;
  currentRole: string;
  industry: string;
  skills: unknown;
  targetRole: string;
  targetTimelineMonths: number;
  preferredLearningHoursPerWeek: number;
  reports: Array<{
    readinessScore: number;
    reportData: unknown;
  }>;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function parseReportData(raw: unknown): CareerReport | null {
  if (!raw || typeof raw !== "object") return null;
  return raw as CareerReport;
}

export function buildCompactAssessmentProfile(
  assessment: AssessmentWithReports
): CompactAssessmentProfile {
  const latestReport = assessment.reports[0];
  const report = parseReportData(latestReport?.reportData);

  return {
    targetRole: assessment.targetRole,
    currentRole: assessment.currentRole,
    industry: assessment.industry,
    education: assessment.education,
    experienceYears: assessment.experienceYears,
    weeklyHours: assessment.preferredLearningHoursPerWeek,
    timelineMonths: assessment.targetTimelineMonths,
    skills: asStringArray(assessment.skills).slice(0, 10),
    readinessScore: latestReport?.readinessScore ?? report?.readinessScore ?? null,
    topCareerMatches: (report?.careerMatches ?? []).slice(0, 3).map((m) => ({
      role: m.role,
      fitScore: m.fitScore,
    })),
    topSkillGaps: (report?.skillGaps ?? []).slice(0, 4).map((g) => ({
      skill: g.skill,
      priority: g.priority,
    })),
    roadmapPhases: (report?.roadmap ?? []).map((p, idx) => ({
      phaseNumber: idx + 1,
      phase: p.phase,
      timeframe: p.timeframe,
    })),
    nextActions: (report?.nextActions ?? []).slice(0, 3),
  };
}

export function extractRelevantRoadmapPhase(
  userMessage: string,
  assessment: AssessmentWithReports
): SelectiveRoadmapPhase | null {
  const latestReport = assessment.reports[0];
  const report = parseReportData(latestReport?.reportData);
  const roadmap = report?.roadmap ?? [];
  if (roadmap.length === 0) return null;

  const lower = userMessage.toLowerCase();

  // Check explicit phase number reference (e.g. "phase 1", "step 2")
  const numMatch = lower.match(/\b(?:phase|step|stage)\s*(\d+)\b/);
  if (numMatch) {
    const idx = Number.parseInt(numMatch[1], 10) - 1;
    if (idx >= 0 && idx < roadmap.length) {
      const p = roadmap[idx];
      return {
        phaseNumber: idx + 1,
        phase: p.phase,
        timeframe: p.timeframe,
        objectives: p.objectives,
        deliverables: p.deliverables,
      };
    }
  }

  // Check timeframe or phase title keyword match
  for (let i = 0; i < roadmap.length; i++) {
    const p = roadmap[i];
    const titleWords = p.phase
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    const timeframeLower = p.timeframe.toLowerCase();

    if (
      lower.includes(timeframeLower) ||
      titleWords.some((word) => lower.includes(word))
    ) {
      return {
        phaseNumber: i + 1,
        phase: p.phase,
        timeframe: p.timeframe,
        objectives: p.objectives,
        deliverables: p.deliverables,
      };
    }
  }

  return null;
}

export interface AssembledChatContext {
  systemInstruction: string;
  contents: Array<{
    role: "user" | "model";
    parts: Array<{ text: string }>;
  }>;
}

export async function assembleChatContext(params: {
  sessionId: string;
  userId: string;
  userMessage: string;
  assessment: AssessmentWithReports;
}): Promise<AssembledChatContext> {
  const { sessionId, userMessage, assessment } = params;

  const [summaryRow, recentRows] = await Promise.all([
    prisma.conversationSummary.findUnique({
      where: { sessionId },
      select: { summary: true },
    }),
    prisma.chatMessage.findMany({
      where: {
        sessionId,
        status: "complete",
      },
      orderBy: { createdAt: "desc" },
      take: MAX_RECENT_MESSAGES,
      select: {
        id: true,
        role: true,
        content: true,
      },
    }),
  ]);

  // Reverse into chronological order and bound total character budget
  const chronological = recentRows.reverse();
  const boundedMessages: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
  let charBudget = MAX_RECENT_CONTEXT_CHARS;

  for (let i = chronological.length - 1; i >= 0; i--) {
    const msg = chronological[i];
    const len = msg.content.length;
    if (boundedMessages.length > 0 && charBudget - len < 0) {
      break;
    }
    charBudget -= len;
    boundedMessages.unshift({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    });
  }

  // Ensure the current user message is the final turn
  const last = boundedMessages[boundedMessages.length - 1];
  if (!last || last.role !== "user" || last.parts[0]?.text !== userMessage) {
    boundedMessages.push({
      role: "user",
      parts: [{ text: userMessage }],
    });
  }

  const profile = buildCompactAssessmentProfile(assessment);
  const relevantPhase = extractRelevantRoadmapPhase(userMessage, assessment);
  const systemInstruction = buildChatSystemPrompt({
    profile,
    rollingSummary: summaryRow?.summary ?? null,
    relevantPhase,
  });

  return {
    systemInstruction,
    contents: boundedMessages,
  };
}

export async function maybeUpdateRollingSummary(params: {
  sessionId: string;
  userId: string;
}): Promise<void> {
  const { sessionId, userId } = params;

  const existingSummary = await prisma.conversationSummary.findUnique({
    where: { sessionId },
  });

  // Fetch all complete messages to determine how many sit outside the recent window
  const allMessages = await prisma.chatMessage.findMany({
    where: { sessionId, status: "complete" },
    orderBy: { createdAt: "asc" },
    select: { id: true, role: true, content: true },
  });

  if (allMessages.length <= MAX_RECENT_MESSAGES + SUMMARY_TRIGGER_THRESHOLD) {
    return;
  }

  const cutoffIndex = allMessages.length - MAX_RECENT_MESSAGES;
  const messagesToSummarize = allMessages.slice(0, cutoffIndex);
  const lastIncluded = messagesToSummarize[messagesToSummarize.length - 1];

  if (!lastIncluded || existingSummary?.throughMessageId === lastIncluded.id) {
    return;
  }

  let startIndex = 0;
  if (existingSummary?.throughMessageId) {
    const prevIdx = messagesToSummarize.findIndex(
      (m) => m.id === existingSummary.throughMessageId
    );
    if (prevIdx >= 0) {
      startIndex = prevIdx + 1;
    }
  }

  const deltaMessages = messagesToSummarize.slice(startIndex);
  if (deltaMessages.length < SUMMARY_TRIGGER_THRESHOLD) {
    return;
  }

  const transcript = deltaMessages
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join("\n");

  const promptInput = existingSummary?.summary
    ? `EXISTING SUMMARY:\n${existingSummary.summary}\n\nNEW TURNS TO MERGE:\n${transcript}`
    : `CONVERSATION TURNS TO SUMMARIZE:\n${transcript}`;

  const client = createGeminiClient();
  const models = getSummaryModelCandidates();
  const startMs = Date.now();

  for (const model of models) {
    try {
      const response = await client.models.generateContent({
        model,
        contents: promptInput,
        config: {
          systemInstruction: ROLLING_SUMMARY_SYSTEM_PROMPT,
          maxOutputTokens: SUMMARY_MAX_OUTPUT_TOKENS,
        },
      });

      const summaryText = response.text?.trim();
      if (!summaryText) continue;

      if (existingSummary) {
        await prisma.conversationSummary.updateMany({
          where: {
            id: existingSummary.id,
            version: existingSummary.version,
          },
          data: {
            summary: summaryText,
            throughMessageId: lastIncluded.id,
            version: existingSummary.version + 1,
          },
        });
      } else {
        await prisma.conversationSummary.create({
          data: {
            sessionId,
            summary: summaryText,
            throughMessageId: lastIncluded.id,
            version: 1,
          },
        });
      }

      await recordAiUsage({
        userId,
        sessionId,
        requestType: "summary",
        modelId: model,
        inputTokens: response.usageMetadata?.promptTokenCount ?? null,
        outputTokens: response.usageMetadata?.candidatesTokenCount ?? null,
        cachedTokens: response.usageMetadata?.cachedContentTokenCount ?? null,
        latencyMs: Date.now() - startMs,
        success: true,
      });
      return;
    } catch {
      // Try next fallback model
    }
  }
}
