import { NextResponse } from "next/server";
import * as z from "zod";

const careerAssessmentSchema = z
  .object({
    education: z.string().trim().min(1, "Education is required"),
    currentRole: z.string().trim().min(1, "Current role is required"),
    industry: z.string().trim().min(1, "Industry is required"),
    customIndustry: z.string().trim().optional(),
    skills: z.array(z.string().trim().min(1)).min(1, "Select at least one skill"),
    interests: z
      .array(z.string().trim().min(1))
      .min(1, "Select at least one interest"),
    targetCareer: z.string().trim().min(1, "Target career is required"),
    learningHours: z.string().trim().min(1, "Learning hours are required"),
    timeline: z.string().trim().min(1, "Timeline is required"),
    learningStyle: z.string().trim().optional(),
    careerGoalNote: z.string().trim().optional(),
  })
  .refine(
    (data) =>
      data.industry !== "Others" || Boolean(data.customIndustry?.trim()),
    {
      message: "Please specify your industry",
      path: ["customIndustry"],
    }
  );

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    const parsed = careerAssessmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid career assessment payload",
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const resolvedIndustry =
      data.industry === "Others" && data.customIndustry
        ? data.customIndustry
        : data.industry;

    return NextResponse.json({
      success: true,
      assessment: {
        ...data,
        industry: resolvedIndustry,
      },
    });
  } catch (error) {
    console.error("[Career Assessment API] Error:", error);
    return NextResponse.json(
      { error: "Failed to process career assessment" },
      { status: 500 }
    );
  }
}
