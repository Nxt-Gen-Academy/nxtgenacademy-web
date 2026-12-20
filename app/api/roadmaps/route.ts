import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-server";
import type { CareerReport } from "@/lib/ai/report-schema";
import { prisma } from "@/lib/prisma";
import { hasJsonContentType, isSameOrigin } from "@/lib/security/origin";
import { createSavedRoadmapSchema } from "@/lib/validation/roadmap";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  if (!auth.user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  try {
    const roadmaps = await prisma.savedRoadmap.findMany({
      where: { userId: auth.user.id },
      orderBy: { updatedAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ roadmaps });
  } catch (err) {
    console.error("[Roadmaps GET] Error:", err);
    return NextResponse.json(
      { error: "Failed to load saved roadmaps." },
      { status: 500 }
    );
  }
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

  const parsed = createSavedRoadmapSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Invalid saved roadmap payload.",
      },
      { status: 400 }
    );
  }

  const { reportId, title } = parsed.data;

  try {
    const report = await prisma.careerReport.findFirst({
      where: {
        id: reportId,
        userId: auth.user.id,
      },
      include: {
        assessment: {
          select: {
            targetRole: true,
            targetTimelineMonths: true,
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: "Career report not found." },
        { status: 404 }
      );
    }

    const existing = await prisma.savedRoadmap.findFirst({
      where: {
        userId: auth.user.id,
        reportId: report.id,
      },
    });

    if (existing) {
      return NextResponse.json(
        { roadmap: existing, alreadySaved: true },
        { status: 200 }
      );
    }

    const reportData = report.reportData as Partial<CareerReport>;
    const roadmapPhases = Array.isArray(reportData.roadmap)
      ? reportData.roadmap
      : [];
    const projectIdeas = Array.isArray(reportData.projectIdeas)
      ? reportData.projectIdeas
      : [];

    const created = await prisma.savedRoadmap.create({
      data: {
        userId: auth.user.id,
        reportId: report.id,
        title: title || `${report.assessment.targetRole} Roadmap`,
        targetRole: report.assessment.targetRole,
        timelineMonths: report.assessment.targetTimelineMonths,
        roadmapData: {
          roadmap: roadmapPhases,
          projectIdeas,
        },
        completedSteps: [],
      },
    });

    return NextResponse.json(
      { roadmap: created, alreadySaved: false },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Roadmaps POST] Error:", err);
    return NextResponse.json(
      { error: "Failed to save roadmap." },
      { status: 500 }
    );
  }
}
