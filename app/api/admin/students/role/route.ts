import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { hasJsonContentType, isSameOrigin } from "@/lib/security/origin";

export const runtime = "nodejs";

const roleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["student", "admin"]),
});

export async function PATCH(req: NextRequest) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }
  if (!hasJsonContentType(req)) {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415 }
    );
  }

  const auth = await requireAdmin();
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

  const parsed = roleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid userId or role." },
      { status: 400 }
    );
  }

  const { userId, role } = parsed.data;

  if (userId === auth.user.id && role !== "admin") {
    return NextResponse.json(
      { error: "You cannot remove your own administrator role." },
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
          "Role management is not configured. Contact system administrator.",
      },
      { status: 503 }
    );
  }

  const { data: targetRole, error: targetError } = await admin
    .from("user_roles")
    .select("role, active")
    .eq("user_id", userId)
    .maybeSingle();

  if (targetError) {
    return NextResponse.json(
      { error: "Could not look up target user role." },
      { status: 500 }
    );
  }

  if (!targetRole) {
    return NextResponse.json(
      { error: "User role record not found." },
      { status: 404 }
    );
  }

  if (targetRole.role === role) {
    return NextResponse.json({ ok: true, userId, role });
  }

  if (targetRole.role === "admin" && role !== "admin" && targetRole.active) {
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
        { error: "Cannot demote the last active administrator." },
        { status: 409 }
      );
    }
  }

  const { error: updateError } = await admin
    .from("user_roles")
    .update({ role })
    .eq("user_id", userId);

  if (updateError) {
    return NextResponse.json(
      { error: "Could not update user role." },
      { status: 500 }
    );
  }

  const action = role === "admin" ? "role_promoted" : "role_demoted";
  const { error: auditError } = await admin.from("admin_audit_log").insert({
    actor_id: auth.user.id,
    action,
    target_user_id: userId,
    details: {
      previousRole: targetRole.role,
      newRole: role,
    },
  });

  if (auditError) {
    console.error("Audit log insert failed", {
      actorId: auth.user.id,
      targetUserId: userId,
      action,
      message: auditError.message,
    });
  }

  return NextResponse.json({ ok: true, userId, role });
}
