import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: "student" | "admin";
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return null;

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;

    const { data: membership, error: roleError } = await supabase
      .from("user_roles")
      .select("role, active")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (roleError || !membership?.active) {
      return null;
    }

    const meta = data.user.user_metadata ?? {};
    const name =
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      data.user.email?.split("@")[0] ||
      "Learner";

    return {
      id: data.user.id,
      email: data.user.email || "",
      name,
      role: membership.role as "student" | "admin",
    };
  } catch {
    return null;
  }
}

export async function requireUser() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return {
      supabase: null,
      user: null,
      role: null,
      response: NextResponse.json(
        { error: "Authentication service unavailable." },
        { status: 500 }
      ),
    };
  }

  // Always use getUser() on the server to verify JWT signature and revocation state.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      role: null,
      response: NextResponse.json({ error: "Please sign in." }, { status: 401 }),
    };
  }

  const { data: membership, error: roleError } = await supabase
    .from("user_roles")
    .select("role, active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError || !membership?.active) {
    return {
      supabase,
      user: null,
      role: null,
      response: NextResponse.json(
        {
          error:
            "Your NxtGen access is not active. Contact the academy administrator.",
        },
        { status: 403 }
      ),
    };
  }

  return {
    supabase,
    user,
    role: membership.role as "student" | "admin",
    response: null,
  };
}

export async function requireAdmin() {
  const result = await requireUser();
  if (result.response) return result;

  if (result.role !== "admin") {
    return {
      ...result,
      response: NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      ),
    };
  }

  return result;
}
