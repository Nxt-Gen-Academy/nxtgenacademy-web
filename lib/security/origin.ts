import type { NextRequest } from "next/server";

/**
 * Verifies that mutating requests come from the same origin (CSRF defense-in-depth).
 */
export function isSameOrigin(req: NextRequest): boolean {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") return false;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const expectedOrigin = (() => {
    if (appUrl) {
      try {
        return new URL(appUrl).origin;
      } catch {
        return null;
      }
    }
    return req.nextUrl.origin;
  })();

  if (!expectedOrigin) return false;

  const origin = req.headers.get("origin");
  if (origin) return origin === expectedOrigin;

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  return true;
}

export function hasJsonContentType(req: NextRequest): boolean {
  const contentType = req.headers.get("content-type") || "";
  return contentType.toLowerCase().includes("application/json");
}
