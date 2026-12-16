import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-server";
import {
  classifyGeminiError,
  createGeminiClient,
  getTtsModelCandidates,
} from "@/lib/ai/gemini-client";
import {
  checkUserTtsRateLimit,
  recordAiUsage,
} from "@/lib/ai/rate-limit";
import { hasJsonContentType, isSameOrigin } from "@/lib/security/origin";

export const runtime = "nodejs";

const MAX_TTS_TEXT_LENGTH = 2500;

const ttsSchema = z.object({
  text: z.string().min(1, "Text is required.").max(10_000),
  messageId: z.string().trim().min(1).max(120).optional(),
});

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Prepends a standard 44-byte RIFF/WAVE header to raw 24 kHz 16-bit mono PCM.
 */
function pcmBase64ToWavBuffer(base64Pcm: string, sampleRate = 24000): Buffer {
  const pcmData = Buffer.from(base64Pcm, "base64");
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmData.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size for PCM
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmData.length, 40);

  return Buffer.concat([header, pcmData]);
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }
  if (!hasJsonContentType(req)) {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415 }
    );
  }

  const auth = await requireUser();
  if (auth.response) return auth.response;
  if (!auth.user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = ttsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid TTS request." },
      { status: 400 }
    );
  }

  const cleanedText = stripMarkdownForSpeech(parsed.data.text);
  if (!cleanedText) {
    return NextResponse.json(
      { error: "No speakable text provided." },
      { status: 400 }
    );
  }
  if (cleanedText.length > MAX_TTS_TEXT_LENGTH) {
    return NextResponse.json(
      {
        error: `Text must be ${MAX_TTS_TEXT_LENGTH} characters or fewer.`,
      },
      { status: 400 }
    );
  }

  const rateLimit = await checkUserTtsRateLimit(auth.user.id);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: rateLimit.reason },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }

  const startMs = Date.now();
  const candidates = getTtsModelCandidates();
  let usedModel = candidates[0];

  try {
    const client = createGeminiClient();
    let base64Audio: string | null = null;
    let lastErr: unknown = null;

    for (const model of candidates) {
      usedModel = model;
      try {
        const response = await client.models.generateContent({
          model,
          contents: cleanedText,
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: "Kore" },
              },
            },
          },
        });

        const parts = response.candidates?.[0]?.content?.parts ?? [];
        const audioPart = parts.find(
          (p) => typeof p.inlineData?.data === "string" && p.inlineData.data.length > 0
        );

        if (audioPart?.inlineData?.data) {
          base64Audio = audioPart.inlineData.data;
          break;
        }
        lastErr = new Error("Empty audio response from Gemini TTS.");
      } catch (err) {
        lastErr = err;
      }
    }

    if (!base64Audio) {
      throw lastErr ?? new Error("TTS generation failed.");
    }

    const wavBuffer = pcmBase64ToWavBuffer(base64Audio);

    void recordAiUsage({
      userId: auth.user.id,
      requestType: "tts",
      modelId: usedModel,
      latencyMs: Date.now() - startMs,
      success: true,
    }).catch(() => {});

    return new Response(new Uint8Array(wavBuffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (err) {
    const classified = classifyGeminiError(err);

    await recordAiUsage({
      userId: auth.user.id,
      requestType: "tts",
      modelId: usedModel,
      latencyMs: Date.now() - startMs,
      success: false,
      errorCategory: classified.category,
    });

    const status =
      classified.category === "quota_exhausted" ||
      classified.category === "rate_limit"
        ? 429
        : 502;

    return NextResponse.json({ error: classified.userMessage }, { status });
  }
}
