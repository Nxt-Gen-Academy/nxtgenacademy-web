import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isSameOrigin } from "@/lib/security/origin";

export const runtime = "nodejs";

const userIdSchema = z.string().uuid();

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }

  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  if (!auth.user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  const { userId: rawUserId } = await context.params;
  const parsedId = userIdSchema.safeParse(rawUserId);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Invalid userId." }, { status: 400 });
  }
  const userId = parsedId.data;

  if (userId === auth.user.id) {
    return NextResponse.json(
      { error: "You cannot delete your own administrator account." },
      { status: 400 }
    );
  }

  let admin;
  try {
    admin = supabaseAdmin();
  } catch {
    return NextResponse.json(
      {
        error:
          "User deletion is not configured. Contact system administrator.",
      },
      { status: 503 }
    );
  }

  const [{ data: targetRole, error: roleError }, { data: authLookup }] =
    await Promise.all([
      admin
        .from("user_roles")
        .select("role, active")
        .eq("user_id", userId)
        .maybeSingle(),
      admin.auth.admin.getUserById(userId),
    ]);

  if (roleError) {
    return NextResponse.json(
      { error: "Could not look up target user role." },
      { status: 500 }
    );
  }

  if (!targetRole && !authLookup?.user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (targetRole?.role === "admin" && targetRole.active) {
    const { count: activeAdminCount, error: countError } = await admin
      .from("user_roles")
      .select("user_id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("active", true);

    if (countError) {
      return NextResponse.json(
        { error: "Could not verify administrator count." },
        { status: 500 }
      );
    }

    if ((activeAdminCount ?? 0) <= 1) {
      return NextResponse.json(
        { error: "Cannot delete the last active administrator." },
        { status: 409 }
      );
    }
  }

  // 1. Delete all user-owned application data in Prisma (dependency-safe order, PgBouncer-safe)
  try {
    await prisma.userAiUsage.deleteMany({ where: { userId } });
    await prisma.chatMessage.deleteMany({ where: { userId } });
    await prisma.conversationSummary.deleteMany({
      where: { session: { userId } },
    });
    await prisma.chatSession.deleteMany({ where: { userId } });
    await prisma.careerReport.deleteMany({ where: { userId } });
    await prisma.careerAssessment.deleteMany({ where: { userId } });
  } catch (err) {
    console.error("Prisma user data deletion failed:", {
      actorId: auth.user.id,
      targetUserId: userId,
      message: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json(
      { error: "Could not delete user application data." },
      { status: 500 }
    );
  }

  // 2. Preserve audit trail before removing auth.users (on delete set null)
  const { error: auditError } = await admin.from("admin_audit_log").insert({
    actor_id: auth.user.id,
    action: "user_deleted",
    target_user_id: userId,
    details: {
      email: authLookup?.user?.email ?? null,
      previousRole: targetRole?.role ?? null,
    },
  });

  if (auditError) {
    console.error("Audit log insert failed", {
      actorId: auth.user.id,
      targetUserId: userId,
      action: "user_deleted",
      message: auditError.message,
    });
  }

  // 3. Delete Supabase profile, role, and Auth user
  await Promise.all([
    admin.from("profiles").delete().eq("id", userId),
    admin.from("user_roles").delete().eq("user_id", userId),
  ]);

  if (authLookup?.user) {
    const { error: deleteAuthError } =
      await admin.auth.admin.deleteUser(userId);
    if (deleteAuthError) {
      console.error("deleteUser failed:", {
        actorId: auth.user.id,
        targetUserId: userId,
        message: deleteAuthError.message,
      });
      return NextResponse.json(
        { error: "Could not delete authentication account." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ ok: true, userId });
}
