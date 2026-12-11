import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(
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
  const { searchParams } = new URL(req.url);
  const rawLimit = Number.parseInt(searchParams.get("limit") || "30", 10);
  const limit = Number.isFinite(rawLimit)
    ? Math.min(Math.max(rawLimit, 1), 50)
    : 30;
  const cursor = searchParams.get("cursor");

  try {
    const session = await prisma.chatSession.findFirst({
      where: {
        id: sessionId,
        userId: user.id,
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
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Chat session not found." },
        { status: 404 }
      );
    }

    const rows = await prisma.chatMessage.findMany({
      where: {
        sessionId: session.id,
        userId: user.id,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor
        ? {
            cursor: { id: cursor },
            skip: 1,
          }
        : {}),
      select: {
        id: true,
        role: true,
        content: true,
        status: true,
        modelId: true,
        createdAt: true,
      },
    });

    const hasMore = rows.length > limit;
    const pageRows = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? pageRows[pageRows.length - 1]?.id ?? null : null;
    const messages = pageRows.reverse();

    return NextResponse.json({
      session,
      messages,
      nextCursor,
    });
  } catch (err) {
    console.error("[Chat Session Detail] Error:", err);
    return NextResponse.json(
      { error: "Failed to load chat session." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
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

  try {
    const deleted = await prisma.chatSession.deleteMany({
      where: {
        id: sessionId,
        userId: user.id,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: "Chat session not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Chat Session Delete] Error:", err);
    return NextResponse.json(
      { error: "Failed to delete chat session." },
      { status: 500 }
    );
  }
}
