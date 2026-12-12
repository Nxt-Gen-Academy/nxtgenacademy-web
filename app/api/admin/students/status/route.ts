import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { hasJsonContentType, isSameOrigin } from "@/lib/security/origin";

export const runtime = "nodejs";

const statusSchema = z.object({
  userId: z.string().uuid(),
  active: z.boolean(),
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

  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid userId or active status." },
      { status: 400 }
    );
  }

  const { userId, active } = parsed.data;

  if (userId === auth.user.id && !active) {
    return NextResponse.json(
      { error: "You cannot suspend your own administrator account." },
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
          "Student lifecycle management is not configured. Contact system administrator.",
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

  if (targetRole.role === "admin") {
    return NextResponse.json(
      { error: "Administrator accounts cannot be modified here." },
      { status: 409 }
    );
  }

  const { error: updateRoleError } = await admin
    .from("user_roles")
    .update({ active })
    .eq("user_id", userId);

  if (updateRoleError) {
    return NextResponse.json(
      { error: "Could not update student status." },
      { status: 500 }
    );
  }

  const { error: banError } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: active ? "none" : "876000h",
  });

  if (banError) {
    // Compensating rollback of user_roles.active if Auth ban/unban fails
    await admin
      .from("user_roles")
      .update({ active: targetRole.active })
      .eq("user_id", userId);

    console.error("updateUserById ban update failed", {
      actorId: auth.user.id,
      targetUserId: userId,
      message: banError.message,
    });
    return NextResponse.json(
      { error: "Could not update authentication status for student." },
      { status: 500 }
    );
  }

  const action = active ? "student_reactivated" : "student_suspended";
  const { error: auditError } = await admin.from("admin_audit_log").insert({
    actor_id: auth.user.id,
    action,
    target_user_id: userId,
    details: { active },
  });

  if (auditError) {
    console.error("Audit log insert failed", {
      actorId: auth.user.id,
      targetUserId: userId,
      action,
      message: auditError.message,
    });
  }

  return NextResponse.json({ ok: true, userId, active });
}
