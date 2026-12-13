import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { getAdminOverviewData } from "@/lib/admin-data";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) {
    return auth.response;
  }

  try {
    const data = await getAdminOverviewData();
    return NextResponse.json(data);
  } catch (err) {
    console.error("Failed to fetch admin overview:", err);
    return NextResponse.json(
      { error: "Unable to load admin overview." },
      { status: 500 }
    );
  }
}
