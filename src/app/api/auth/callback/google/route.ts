import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  GOOGLE_TOKEN_ENDPOINT,
  OAUTH_TX_COOKIE_NAME,
  getBaseUrl,
  getGoogleOAuthConfig,
  sanitizeRedirectPath,
} from "@/lib/auth/config";
import { verifyGoogleIdToken } from "@/lib/auth/crypto";
import { attachSessionCookie, readOAuthTxCookie } from "@/lib/auth/session";
import { upsertGoogleUser } from "@/lib/auth/user-store";

function redirectWithError(baseUrl: string, errorCode: string) {
  const url = new URL("/login/", baseUrl);
  url.searchParams.set("error", errorCode);
  const res = NextResponse.redirect(url);
  res.cookies.set(OAUTH_TX_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  return res;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(req: NextRequest) {
  const baseUrl = getBaseUrl(req);
  const { clientId, clientSecret, isConfigured } = getGoogleOAuthConfig();

  if (!isConfigured) {
    return redirectWithError(baseUrl, "oauth_not_configured");
  }

  const oauthError = req.nextUrl.searchParams.get("error");
  if (oauthError) {
    return redirectWithError(
      baseUrl,
      oauthError === "access_denied" ? "access_denied" : "oauth_provider_error"
    );
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state) {
    return redirectWithError(baseUrl, "missing_oauth_params");
  }

  const txCookie = req.cookies.get(OAUTH_TX_COOKIE_NAME)?.value;
  const tx = readOAuthTxCookie(txCookie);
  if (!tx || !safeEqual(tx.state, state)) {
    return redirectWithError(baseUrl, "invalid_state");
  }

  const redirectUri = `${baseUrl}/api/auth/callback/google/`;

  try {
    const tokenRes = await fetch(GOOGLE_TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: tx.codeVerifier,
      }),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      console.error("Google token exchange failed:", tokenRes.status);
      return redirectWithError(baseUrl, "token_exchange_failed");
    }

    const tokenJson = (await tokenRes.json()) as { id_token?: string };
    if (!tokenJson.id_token) {
      return redirectWithError(baseUrl, "missing_id_token");
    }

    const claims = await verifyGoogleIdToken(tokenJson.id_token, tx.nonce);

    const { user } = await upsertGoogleUser({
      sub: claims.sub,
      email: claims.email,
      name: claims.name || claims.email.split("@")[0],
      picture: claims.picture,
    });

    const destination = new URL(sanitizeRedirectPath(tx.next, "/"), baseUrl);
    const res = NextResponse.redirect(destination);
    attachSessionCookie(res, {
      sub: user.sub,
      email: user.email,
      name: user.name,
      picture: user.picture,
    });
    res.cookies.set(OAUTH_TX_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return res;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return redirectWithError(baseUrl, "verification_failed");
  }
}
