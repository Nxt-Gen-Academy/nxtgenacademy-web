import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { id } = await context.params;

  try {
    const report = await prisma.careerReport.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
        assessment: true,
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: "Career report not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ report });
  } catch (err) {
    console.error("[Career Report Detail] Error:", err);
    return NextResponse.json(
      { error: "Failed to load career report." },
      { status: 500 }
    );
  }
}
