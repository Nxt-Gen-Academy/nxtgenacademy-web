import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { getUserDailyChatQuota } from "@/lib/ai/rate-limit";
import { prisma } from "@/lib/prisma";
import { createSessionSchema } from "@/lib/validation/chat";

export const runtime = "nodejs";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const [sessions, quota] = await Promise.all([
      prisma.chatSession.findMany({
        where: { userId: user.id },
        orderBy: { updatedAt: "desc" },
        take: 50,
        include: {
          assessment: {
            select: {
              id: true,
              targetRole: true,
              currentRole: true,
              industry: true,
            },
          },
          _count: {
            select: { messages: true },
          },
        },
      }),
      getUserDailyChatQuota(user.id),
    ]);

    return NextResponse.json({ sessions, quota });
  } catch (err) {
    console.error("[Chat Sessions List] Error:", err);
    return NextResponse.json(
      { error: "Failed to load chat sessions." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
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

  const parsed = createSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Invalid chat session payload.",
      },
      { status: 400 }
    );
  }

  const { assessmentId, title, initialFaq } = parsed.data;

  try {
    const assessment = await prisma.careerAssessment.findFirst({
      where: {
        id: assessmentId,
        userId: user.id,
      },
      select: {
        id: true,
        targetRole: true,
        currentRole: true,
        industry: true,
      },
    });

    if (!assessment) {
      return NextResponse.json(
        { error: "Career assessment not found." },
        { status: 404 }
      );
    }

    const session = await prisma.chatSession.create({
      data: {
        userId: user.id,
        assessmentId: assessment.id,
        title:
          title ||
          (initialFaq
            ? initialFaq.question.slice(0, 80)
            : `${assessment.targetRole} Coaching`),
        ...(initialFaq
          ? {
              messages: {
                create: [
                  {
                    userId: user.id,
                    role: "user",
                    content: initialFaq.question,
                    status: "complete",
                  },
                  {
                    userId: user.id,
                    role: "assistant",
                    content: initialFaq.answer,
                    status: "complete",
                    modelId: "nexai-faq",
                  },
                ],
              },
            }
          : {}),
      },
      include: {
        assessment: {
          select: {
            id: true,
            targetRole: true,
            currentRole: true,
            industry: true,
          },
        },
        _count: {
          select: { messages: true },
        },
      },
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    console.error("[Chat Session Create] Error:", err);
    return NextResponse.json(
      { error: "Failed to create chat session." },
      { status: 500 }
    );
  }
}
