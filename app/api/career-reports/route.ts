import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  try {
    const reports = await prisma.careerReport.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        assessment: {
          select: {
            targetRole: true,
            currentRole: true,
            industry: true,
            education: true,
            targetTimelineMonths: true,
            preferredLearningHoursPerWeek: true,
          },
        },
      },
    });

    return NextResponse.json({ reports });
  } catch (err) {
    console.error("[Career Reports List] Error:", err);
    return NextResponse.json(
      { error: "Failed to load career reports." },
      { status: 500 }
    );
  }
}
