import { NextResponse } from "next/server";
import * as z from "zod";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { generateCareerReport } from "@/lib/ai/provider";
import { assessmentSchema } from "@/lib/validation/assessment";
import type { Prisma } from "@/lib/generated/prisma";

const requestSchema = assessmentSchema.extend({
  customIndustry: z.string().trim().max(120).optional(),
  learningStyle: z.string().trim().max(160).optional(),
  careerGoalNote: z.string().trim().max(1000).optional(),
});

export async function POST(req: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required. Please sign in to generate a report." },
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

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Invalid career assessment input.",
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const resolvedIndustry =
    data.industry === "Others" && data.customIndustry?.trim()
      ? data.customIndustry.trim()
      : data.industry;

  if (data.industry === "Others" && !data.customIndustry?.trim()) {
    return NextResponse.json(
      { error: "Please specify your industry." },
      { status: 400 }
    );
  }

  const profileInput = {
    fullName: data.fullName || user.name,
    education: data.education,
    experienceYears: data.experienceYears,
    currentRole: data.currentRole,
    industry: resolvedIndustry,
    skills: data.skills,
    interests: data.interests,
    targetRole: data.targetRole,
    targetTimelineMonths: data.targetTimelineMonths,
    preferredLearningHoursPerWeek: data.preferredLearningHoursPerWeek,
    location: data.location,
  };

  let report;
  try {
    report = await generateCareerReport(profileInput);
  } catch (err) {
    console.error("[Career Assessment] AI Provider Error:", err);
    return NextResponse.json(
      {
        error:
          "Unable to generate your career report right now. Please try again shortly.",
      },
      { status: 502 }
    );
  }

  try {
    const assessment = await prisma.careerAssessment.create({
      data: {
        userId: user.id,
        fullName: profileInput.fullName,
        education: profileInput.education,
        experienceYears: profileInput.experienceYears,
        currentRole: profileInput.currentRole,
        industry: profileInput.industry,
        skills: profileInput.skills,
        interests: profileInput.interests,
        targetRole: profileInput.targetRole,
        targetTimelineMonths: profileInput.targetTimelineMonths,
        preferredLearningHoursPerWeek:
          profileInput.preferredLearningHoursPerWeek,
        location: profileInput.location,
        learningStyle: data.learningStyle || null,
        careerGoalNote: data.careerGoalNote || null,
        reports: {
          create: {
            userId: user.id,
            readinessScore: report.readinessScore,
            summary: report.summary,
            reportData: report as unknown as Prisma.InputJsonValue,
          },
        },
      },
      include: {
        reports: true,
      },
    });

    const createdReport = assessment.reports[0];
    if (!createdReport) {
      throw new Error("Report relation was not created.");
    }

    return NextResponse.json({
      assessmentId: assessment.id,
      reportId: createdReport.id,
      createdAt: createdReport.createdAt.toISOString(),
      report,
    });
  } catch (err) {
    console.error("[Career Assessment] Persistence Error:", err);
    return NextResponse.json(
      { error: "Failed to save your career report. Please try again." },
      { status: 502 }
    );
  }
}
