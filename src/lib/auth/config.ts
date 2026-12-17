import type { NextRequest } from "next/server";

export const SESSION_COOKIE_NAME = "revizo_session";
export const OAUTH_TX_COOKIE_NAME = "revizo_oauth_tx";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
export const OAUTH_TX_TTL_SECONDS = 5 * 60; // 5 minutes

export const GOOGLE_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
export const GOOGLE_JWKS_ENDPOINT = "https://www.googleapis.com/oauth2/v3/certs";
export const GOOGLE_ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);

export function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
  const authSecret = process.env.AUTH_SECRET?.trim() || "";

  return {
    clientId,
    clientSecret,
    authSecret,
    isConfigured: Boolean(clientId && clientSecret && authSecret && authSecret.length >= 32),
  };
}

export function getBaseUrl(req: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto =
    req.headers.get("x-forwarded-proto") ||
    (host && (host.startsWith("localhost") || host.startsWith("127.0.0.1")) ? "http" : "https");

  if (host) {
    return `${proto}://${host}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}

/**
 * Strictly restricts post-auth redirects to internal relative paths to prevent Open Redirect attacks.
 */
export function sanitizeRedirectPath(raw: string | null | undefined, fallback: string = "/"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  // Reject protocol-relative URLs (//evil.com), backslashes, or non-root schemes
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
