export type AppRole = "admin" | "student" | "user";

export type AuthErrorCode =
  | "not_invited"
  | "access_revoked"
  | "invalid_role"
  | "oauth_callback_failed"
  | "auth_unavailable";

export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  not_invited:
    "Your account hasn't been invited yet. Please contact the administrator for access.",
  access_revoked:
    "Your account access has been revoked or suspended. Please contact the administrator for access.",
  invalid_role:
    "Your account role is missing or invalid. Please contact the administrator for access.",
  oauth_callback_failed:
    "Google sign-in could not be completed. Please try again or contact the administrator.",
  auth_unavailable:
    "Authentication service is temporarily unavailable. Please try again.",
};

export function isValidAppRole(role: unknown): role is AppRole {
  return role === "admin" || role === "student" || role === "user";
}

export function getRedirectPathForRole(role: AppRole): string {
  return role === "admin" ? "/admin-console" : "/dashboard/overview";
}

export function getAuthErrorMessage(
  errorCode?: string | null,
  accessParam?: string | null
): string {
  if (errorCode && errorCode in AUTH_ERROR_MESSAGES) {
    return AUTH_ERROR_MESSAGES[errorCode as AuthErrorCode];
  }
  if (accessParam === "pending") {
    return AUTH_ERROR_MESSAGES.not_invited;
  }
  return "";
}
