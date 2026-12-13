import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import {
  AUTH_ERROR_MESSAGES,
  getRedirectPathForRole,
  isValidAppRole,
  type AppRole,
  type AuthErrorCode,
} from "@/lib/auth-constants";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: AppRole;
}

export type ServerAuthEvaluation =
  | {
      authorized: true;
      user: AuthenticatedUser;
      redirectTo: string;
    }
  | {
      authorized: false;
      errorCode: AuthErrorCode;
      errorMessage: string;
      status: 403 | 500;
    };

function extractDisplayName(user: User): string {
  const meta = user.user_metadata ?? {};
  return (
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    user.email?.split("@")[0] ||
    "Learner"
  );
}

/**
 * Verifies an authenticated Supabase user's invitation, activation state, and
 * role against the trusted server-side `user_roles` table.
 */
export async function evaluateUserAuthorization(
  supabase: SupabaseClient,
  user: User
): Promise<ServerAuthEvaluation> {
  const { data: membership, error: roleError } = await supabase
    .from("user_roles")
    .select("role, active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError) {
    return {
      authorized: false,
      errorCode: "auth_unavailable",
      errorMessage: AUTH_ERROR_MESSAGES.auth_unavailable,
      status: 500,
    };
  }

  if (!membership) {
    return {
      authorized: false,
      errorCode: "not_invited",
      errorMessage: AUTH_ERROR_MESSAGES.not_invited,
      status: 403,
    };
  }

  if (!membership.active) {
    return {
      authorized: false,
      errorCode: "access_revoked",
      errorMessage: AUTH_ERROR_MESSAGES.access_revoked,
      status: 403,
    };
  }

  if (!isValidAppRole(membership.role)) {
    return {
      authorized: false,
      errorCode: "invalid_role",
      errorMessage: AUTH_ERROR_MESSAGES.invalid_role,
      status: 403,
    };
  }

  return {
    authorized: true,
    user: {
      id: user.id,
      email: user.email || "",
      name: extractDisplayName(user),
      role: membership.role,
    },
    redirectTo: getRedirectPathForRole(membership.role),
  };
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) return null;

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;

    const evaluation = await evaluateUserAuthorization(supabase, data.user);
    if (!evaluation.authorized) {
      return null;
    }

    return evaluation.user;
  } catch {
    return null;
  }
}

export async function getServerAuthStatus(): Promise<
  | { state: "unauthenticated" }
  | { state: "authorized"; user: AuthenticatedUser; redirectTo: string }
  | { state: "denied"; errorCode: AuthErrorCode; errorMessage: string }
> {
  try {
    const supabase = await getSupabaseServerClient();
    if (!supabase) {
      return {
        state: "denied",
        errorCode: "auth_unavailable",
        errorMessage: AUTH_ERROR_MESSAGES.auth_unavailable,
      };
    }

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return { state: "unauthenticated" };
    }

    const evaluation = await evaluateUserAuthorization(supabase, data.user);
    if (!evaluation.authorized) {
      return {
        state: "denied",
        errorCode: evaluation.errorCode,
        errorMessage: evaluation.errorMessage,
      };
    }

    return {
      state: "authorized",
      user: evaluation.user,
      redirectTo: evaluation.redirectTo,
    };
  } catch {
    return { state: "unauthenticated" };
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

  const evaluation = await evaluateUserAuthorization(supabase, user);

  if (!evaluation.authorized) {
    return {
      supabase,
      user: null,
      role: null,
      response: NextResponse.json(
        { error: evaluation.errorMessage },
        { status: evaluation.status }
      ),
    };
  }

  return {
    supabase,
    user,
    role: evaluation.user.role,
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
