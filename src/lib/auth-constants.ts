export const AUTH_COOKIE_NAME = "auth_token";
export const AUTH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7;
export const DEFAULT_AUTH_REDIRECT = "/dashboard";

export function getSafeRedirectPath(pathname?: string | null) {
  if (!pathname || !pathname.startsWith("/") || pathname.startsWith("//")) {
    return DEFAULT_AUTH_REDIRECT;
  }

  if (pathname === "/login") {
    return DEFAULT_AUTH_REDIRECT;
  }

  return pathname;
}
