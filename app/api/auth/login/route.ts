import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { evaluateUserAuthorization } from "@/lib/auth-server";
import { AUTH_ERROR_MESSAGES } from "@/lib/auth-constants";
import { hasJsonContentType, isSameOrigin } from "@/lib/security/origin";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ||
          "Please enter a valid email and password.",
      },
      { status: 400 }
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: AUTH_ERROR_MESSAGES.auth_unavailable },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    const isSuspended =
      error?.code === "user_banned" ||
      error?.message?.toLowerCase().includes("banned");

    return NextResponse.json(
      {
        error: isSuspended
          ? AUTH_ERROR_MESSAGES.access_revoked
          : "Invalid email or password. Please try again.",
      },
      { status: isSuspended ? 403 : 401 }
    );
  }

  const evaluation = await evaluateUserAuthorization(supabase, data.user);
  if (!evaluation.authorized) {
    await supabase.auth.signOut();
    return NextResponse.json(
      {
        error: evaluation.errorMessage,
        code: evaluation.errorCode,
      },
      { status: evaluation.status }
    );
  }

  return NextResponse.json({
    ok: true,
    redirectTo: evaluation.redirectTo,
  });
}
