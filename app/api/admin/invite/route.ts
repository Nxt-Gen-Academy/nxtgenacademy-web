import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { hasJsonContentType, isSameOrigin } from "@/lib/security/origin";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LEN = 254;
const MAX_NAME_LEN = 120;

// In-memory per-admin rate limiter (20 invites / minute).
// Replace with Redis / Upstash Ratelimit for multi-instance serverless deployments.
const inviteHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(
  actorId: string,
  limit = 20,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const entry = inviteHits.get(actorId);
  if (!entry || now > entry.resetAt) {
    inviteHits.set(actorId, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  // 1. CSRF / Origin & Content-Type checks
  if (!isSameOrigin(req)) {
    return NextResponse.json({ error: "Forbidden origin." }, { status: 403 });
  }
  if (!hasJsonContentType(req)) {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415 }
    );
  }

  // 2. Authenticate & authorize active admin
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  if (!auth.user) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }

  // 3. Rate limit admin invite calls
  if (!checkRateLimit(auth.user.id)) {
    return NextResponse.json(
      {
        error:
          "Too many invitations sent. Please wait a minute and try again.",
      },
      { status: 429 }
    );
  }

  // 4. Safe JSON parsing & strict validation
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawEmail = (body as Record<string, unknown>)?.email;
  const rawName = (body as Record<string, unknown>)?.full_name;

  if (typeof rawEmail !== "string" || typeof rawName !== "string") {
    return NextResponse.json(
      { error: "Enter a valid student name and email." },
      { status: 400 }
    );
  }

  const email = rawEmail.trim().toLowerCase();
  // Strip ASCII control characters from display name
  const fullName = rawName.replace(/[\u0000-\u001F\u007F]/g, "").trim();

  if (
    !email ||
    email.length > MAX_EMAIL_LEN ||
    !EMAIL_RE.test(email) ||
    !fullName ||
    fullName.length > MAX_NAME_LEN
  ) {
    return NextResponse.json(
      { error: "Enter a valid student name (max 120 chars) and email." },
      { status: 400 }
    );
  }

  // 5. Ensure server secrets & build pinned redirect URL
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
  let admin;
  try {
    admin = supabaseAdmin();
  } catch {
    return NextResponse.json(
      {
        error:
          "Student invitations are not configured. Contact system administrator.",
      },
      { status: 503 }
    );
  }

  const redirectTo = `${appUrl.replace(/\/$/, "")}/auth/confirm`;

  // 6. Send invite via Supabase Auth Admin API
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
    redirectTo,
  });

  if (error || !data.user) {
    console.error("inviteUserByEmail failed", {
      actorId: auth.user.id,
      message: error?.message,
    });
    return NextResponse.json(
      { error: error?.message || "Could not invite student." },
      { status: 400 }
    );
  }

  // 7. Guard against overwriting an existing admin role or reactivating a suspended account
  const { data: existingRole } = await admin
    .from("user_roles")
    .select("role, active")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (existingRole?.role === "admin") {
    return NextResponse.json(
      { error: "This email belongs to an administrator account." },
      { status: 409 }
    );
  }

  if (existingRole && !existingRole.active) {
    return NextResponse.json(
      {
        error:
          "This account is suspended. Reactivate it explicitly instead of inviting.",
      },
      { status: 409 }
    );
  }

  // 8. Provision student role (if new) and profile; rollback Auth user if provisioning fails
  let roleError: { message: string } | null = null;
  if (!existingRole) {
    const res = await admin
      .from("user_roles")
      .insert({ user_id: data.user.id, role: "student", active: true });
    roleError = res.error;
  }

  const { error: profileError } = await admin
    .from("profiles")
    .upsert({ id: data.user.id, full_name: fullName });

  if (roleError || profileError) {
    console.error("Student provisioning failed, rolling back auth user", {
      userId: data.user.id,
      roleError: roleError?.message,
      profileError: profileError?.message,
    });
    if (!existingRole) {
      await admin.auth.admin.deleteUser(data.user.id);
    }
    return NextResponse.json(
      { error: "Could not complete student setup. Please try again." },
      { status: 500 }
    );
  }

  // 9. Write immutable audit log
  const { error: auditError } = await admin.from("admin_audit_log").insert({
    actor_id: auth.user.id,
    action: "student_invited",
    target_user_id: data.user.id,
    details: { email },
  });

  if (auditError) {
    console.error("Audit log insert failed", {
      actorId: auth.user.id,
      targetUserId: data.user.id,
      message: auditError.message,
    });
  }

  return NextResponse.json({
    ok: true,
    message: `Invitation sent to ${email}.`,
  });
}
