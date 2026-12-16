import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  getRedirectPathForRole,
  isValidAppRole,
  type AuthErrorCode,
} from "@/lib/auth-constants";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/admin-console",
  "/admin",
  "/set-password",
];

const ADMIN_PREFIXES = ["/admin-console", "/admin"];

function matchesPrefix(path: string, prefixes: string[]) {
  return prefixes.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

function redirectWithCookies(url: URL, sourceResponse: NextResponse) {
  const redirectResponse = NextResponse.redirect(url);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

function resolveRoleErrorCode(
  roleError: unknown,
  roleRow: { role?: unknown; active?: unknown } | null
): AuthErrorCode | null {
  if (roleError) return "auth_unavailable";
  if (!roleRow) return "not_invited";
  if (!roleRow.active) return "access_revoked";
  if (!isValidAppRole(roleRow.role)) return "invalid_role";
  return null;
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const isProtected = matchesPrefix(path, PROTECTED_PREFIXES);
  const isAdminRoute = matchesPrefix(path, ADMIN_PREFIXES);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fail closed on protected routes if env vars are missing
  if (!url || !key) {
    if (isProtected) {
      return NextResponse.redirect(
        new URL("/login?error=auth_unavailable", request.url)
      );
    }
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtected) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && isProtected) {
    const { data: roleRow, error: roleError } = await supabase
      .from("user_roles")
      .select("role, active")
      .eq("user_id", user.id)
      .maybeSingle();

    const errorCode = resolveRoleErrorCode(roleError, roleRow);
    if (errorCode) {
      await supabase.auth.signOut();
      return redirectWithCookies(
        new URL(`/login?error=${errorCode}`, request.url),
        response
      );
    }

    if (isAdminRoute && roleRow!.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard/overview", request.url));
    }
  }

  // Redirect already-authorized users away from /login to their role home.
  // Unauthorized users on /login are signed out without creating a redirect loop.
  if (user && path === "/login") {
    const { data: roleRow, error: roleError } = await supabase
      .from("user_roles")
      .select("role, active")
      .eq("user_id", user.id)
      .maybeSingle();

    const errorCode = resolveRoleErrorCode(roleError, roleRow);
    if (!errorCode && isValidAppRole(roleRow?.role)) {
      return NextResponse.redirect(
        new URL(getRedirectPathForRole(roleRow.role), request.url)
      );
    }

    await supabase.auth.signOut();
    const hasErrorParam =
      Boolean(request.nextUrl.searchParams.get("error")) ||
      request.nextUrl.searchParams.get("access") === "pending";

    if (!hasErrorParam && errorCode) {
      return redirectWithCookies(
        new URL(`/login?error=${errorCode}`, request.url),
        response
      );
    }

    return response;
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|riv|mp3)$).*)",
  ],
};
