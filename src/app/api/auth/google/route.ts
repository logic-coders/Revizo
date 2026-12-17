import { NextRequest, NextResponse } from "next/server";
import {
  GOOGLE_AUTH_ENDPOINT,
  getBaseUrl,
  getGoogleOAuthConfig,
  sanitizeRedirectPath,
} from "@/lib/auth/config";
import { generatePkceAndState } from "@/lib/auth/crypto";
import { attachOAuthTxCookie } from "@/lib/auth/session";

export async function GET(req: NextRequest) {
  const { clientId, isConfigured } = getGoogleOAuthConfig();
  const baseUrl = getBaseUrl(req);
  const nextPath = sanitizeRedirectPath(req.nextUrl.searchParams.get("next"), "/");

  if (!isConfigured) {
    const loginErr = new URL("/login/", baseUrl);
    loginErr.searchParams.set("error", "oauth_not_configured");
    return NextResponse.redirect(loginErr);
  }

  const { state, nonce, codeVerifier, codeChallenge } = generatePkceAndState();
  const redirectUri = `${baseUrl}/api/auth/callback/google/`;

  const authUrl = new URL(GOOGLE_AUTH_ENDPOINT);
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("nonce", nonce);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("prompt", "select_account");

  const res = NextResponse.redirect(authUrl);
  attachOAuthTxCookie(res, {
    state,
    nonce,
    codeVerifier,
    next: nextPath,
  });
  return res;
}
