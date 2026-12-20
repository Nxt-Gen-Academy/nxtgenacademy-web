import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { hasJsonContentType, isSameOrigin } from "@/lib/security/origin";
import {
  roadmapIdSchema,
  updateSavedRoadmapSchema,
} from "@/lib/validation/roadmap";

export const runtime = "nodejs";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id: rawId } = await context.params;
  const parsedId = roadmapIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid roadmap ID." }, { status: 400 });
  }
  const id = parsedId.data;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsedBody = updateSavedRoadmapSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error:
          parsedBody.error.issues[0]?.message || "Invalid update payload.",
      },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.savedRoadmap.findFirst({
      where: { id, userId: auth.user.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Saved roadmap not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.savedRoadmap.update({
      where: { id },
      data: {
        ...(parsedBody.data.title !== undefined
          ? { title: parsedBody.data.title }
          : {}),
        ...(parsedBody.data.completedSteps !== undefined
          ? {
              completedSteps: Array.from(
                new Set(parsedBody.data.completedSteps)
              ),
            }
          : {}),
      },
    });

    return NextResponse.json({ roadmap: updated });
  } catch (err) {
    console.error("[Roadmaps PATCH] Error:", err);
    return NextResponse.json(
      { error: "Failed to update saved roadmap." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const auth = await requireUser();
  if (auth.response) return auth.response;
  if (!auth.user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const parsedId = roadmapIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid roadmap ID." }, { status: 400 });
  }
  const id = parsedId.data;

  try {
    const result = await prisma.savedRoadmap.deleteMany({
      where: { id, userId: auth.user.id },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Saved roadmap not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("[Roadmaps DELETE] Error:", err);
    return NextResponse.json(
      { error: "Failed to delete saved roadmap." },
      { status: 500 }
    );
  }
}
