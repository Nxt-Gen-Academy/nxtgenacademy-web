import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-server";
import {
  assembleChatContext,
  maybeUpdateRollingSummary,
} from "@/lib/ai/chat-context";
import {
  CHAT_MAX_OUTPUT_TOKENS,
  classifyGeminiError,
  createGeminiClient,
  getChatModelCandidates,
} from "@/lib/ai/gemini-client";
import {
  checkUserChatRateLimit,
  recordAiUsage,
} from "@/lib/ai/rate-limit";
import { prisma } from "@/lib/prisma";
import { sendMessageSchema } from "@/lib/validation/chat";

export const runtime = "nodejs";

function formatSseEvent(event: string, data: unknown): Uint8Array {
  const encoder = new TextEncoder();
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { sessionId } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = sendMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Invalid chat message payload.",
      },
      { status: 400 }
    );
  }

  const { message, clientMessageId } = parsed.data;

  try {
    const session = await prisma.chatSession.findFirst({
      where: {
        id: sessionId,
        userId: user.id,
      },
      include: {
        assessment: {
          include: {
            reports: {
              orderBy: { createdAt: "desc" },
              take: 1,
              select: {
                readinessScore: true,
                reportData: true,
              },
            },
          },
        },
      },
    });

    if (!session || !session.assessment) {
      return NextResponse.json(
        { error: "Chat session or linked assessment not found." },
        { status: 404 }
      );
    }

    const rateLimit = await checkUserChatRateLimit(user.id);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: rateLimit.reason },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        }
      );
    }

    // Idempotent user message persistence
    let userMessageRecord = clientMessageId
      ? await prisma.chatMessage.findFirst({
          where: {
            sessionId: session.id,
            clientMessageId,
          },
        })
      : null;

    if (!userMessageRecord) {
      userMessageRecord = await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          userId: user.id,
          role: "user",
          content: message,
          status: "complete",
          clientMessageId: clientMessageId ?? null,
        },
      });
    }

    const assistantMessageRecord = await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        userId: user.id,
        role: "assistant",
        content: "",
        status: "partial",
      },
    });

    const assembled = await assembleChatContext({
      sessionId: session.id,
      userId: user.id,
      userMessage: message,
      assessment: session.assessment,
    });

    const client = createGeminiClient();
    const candidates = getChatModelCandidates();
    const startMs = Date.now();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let accumulatedText = "";
        let usedModel = candidates[0];
        let inputTokens: number | null = null;
        let outputTokens: number | null = null;
        let cachedTokens: number | null = null;
        const sourceMap = new Map<string, string>();

        controller.enqueue(
          formatSseEvent("meta", {
            userMessageId: userMessageRecord.id,
            assistantMessageId: assistantMessageRecord.id,
          })
        );

        try {
          let lastErr: unknown = null;
          let streamCompleted = false;

          for (const model of candidates) {
            if (req.signal.aborted) break;
            usedModel = model;

            for (const useGoogleSearch of [true, false]) {
              if (req.signal.aborted) break;
              try {
                const responseStream = await client.models.generateContentStream({
                  model,
                  contents: assembled.contents,
                  config: {
                    systemInstruction: assembled.systemInstruction,
                    maxOutputTokens: CHAT_MAX_OUTPUT_TOKENS,
                    ...(useGoogleSearch ? { tools: [{ googleSearch: {} }] } : {}),
                  },
                });

                for await (const chunk of responseStream) {
                  if (req.signal.aborted) break;

                  if (chunk.usageMetadata) {
                    inputTokens = chunk.usageMetadata.promptTokenCount ?? inputTokens;
                    outputTokens =
                      chunk.usageMetadata.candidatesTokenCount ?? outputTokens;
                    cachedTokens =
                      chunk.usageMetadata.cachedContentTokenCount ?? cachedTokens;
                  }

                  const groundingChunks =
                    chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
                  if (Array.isArray(groundingChunks)) {
                    for (const item of groundingChunks) {
                      const uri = item?.web?.uri;
                      if (typeof uri === "string" && uri.length > 0) {
                        sourceMap.set(uri, item.web?.title || uri);
                      }
                    }
                  }

                  const text = chunk.text;
                  if (text) {
                    accumulatedText += text;
                    controller.enqueue(formatSseEvent("delta", { text }));
                  }
                }

                streamCompleted = true;
                break;
              } catch (err) {
                lastErr = err;
                // Do not retry once partial chunks were already sent
                if (accumulatedText.length > 0) {
                  throw err;
                }
              }
            }

            if (streamCompleted) break;
          }

          if (req.signal.aborted) {
            const finalStatus =
              accumulatedText.trim().length > 0 ? "partial" : "failed";
            await prisma.chatMessage.update({
              where: { id: assistantMessageRecord.id },
              data: {
                content: accumulatedText,
                status: finalStatus,
                modelId: usedModel,
                inputTokens,
                outputTokens,
              },
            });
            await recordAiUsage({
              userId: user.id,
              sessionId: session.id,
              requestType: "chat",
              modelId: usedModel,
              inputTokens,
              outputTokens,
              cachedTokens,
              latencyMs: Date.now() - startMs,
              success: false,
              errorCategory: "aborted",
            });
            controller.close();
            return;
          }

          if (!streamCompleted) {
            throw lastErr ?? new Error("AI stream did not complete.");
          }

          const finalContent = accumulatedText.trim();
          if (!finalContent) {
            throw new Error("Empty response from AI provider.");
          }

          await Promise.all([
            prisma.chatMessage.update({
              where: { id: assistantMessageRecord.id },
              data: {
                content: accumulatedText,
                status: "complete",
                modelId: usedModel,
                inputTokens,
                outputTokens,
              },
            }),
            prisma.chatSession.update({
              where: { id: session.id },
              data: { updatedAt: new Date() },
            }),
            recordAiUsage({
              userId: user.id,
              sessionId: session.id,
              requestType: "chat",
              modelId: usedModel,
              inputTokens,
              outputTokens,
              cachedTokens,
              latencyMs: Date.now() - startMs,
              success: true,
            }),
          ]);

          // Best-effort rolling summary update after turn completes
          maybeUpdateRollingSummary({
            sessionId: session.id,
            userId: user.id,
          }).catch((summaryErr) => {
            console.error("[Rolling Summary] Error:", summaryErr);
          });

          const sources = Array.from(sourceMap.entries()).map(
            ([url, title]) => ({ url, title })
          );

          controller.enqueue(
            formatSseEvent("done", {
              assistantMessageId: assistantMessageRecord.id,
              status: "complete",
              modelId: usedModel,
              inputTokens,
              outputTokens,
              sources,
            })
          );
          controller.close();
        } catch (err) {
          console.error("[Chat Stream] Error:", err);
          const classified = classifyGeminiError(err);
          const finalStatus =
            accumulatedText.trim().length > 0 ? "partial" : "failed";

          await Promise.allSettled([
            prisma.chatMessage.update({
              where: { id: assistantMessageRecord.id },
              data: {
                content: accumulatedText,
                status: finalStatus,
                modelId: usedModel,
                inputTokens,
                outputTokens,
              },
            }),
            recordAiUsage({
              userId: user.id,
              sessionId: session.id,
              requestType: "chat",
              modelId: usedModel,
              inputTokens,
              outputTokens,
              cachedTokens,
              latencyMs: Date.now() - startMs,
              success: false,
              errorCategory: classified.category,
            }),
          ]);

          try {
            controller.enqueue(
              formatSseEvent("error", {
                message: classified.userMessage,
                category: classified.category,
                assistantMessageId: assistantMessageRecord.id,
                status: finalStatus,
              })
            );
            controller.close();
          } catch {
            // Stream already closed
          }
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("[Chat Stream Setup] Error:", err);
    return NextResponse.json(
      { error: "Unable to start chat stream right now." },
      { status: 500 }
    );
  }
}
