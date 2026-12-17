import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import {
  OAUTH_TX_COOKIE_NAME,
  OAUTH_TX_TTL_SECONDS,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
} from "./config";
import { signPayload, verifySignedPayload } from "./crypto";

export interface SessionUser {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  iat?: number;
  exp?: number;
}

export interface OAuthTransaction {
  state: string;
  nonce: string;
  codeVerifier: string;
  next: string;
  iat?: number;
  exp?: number;
}

const isProd = () => process.env.NODE_ENV === "production";

export async function getServerSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const verified = verifySignedPayload<SessionUser>(raw);
  if (!verified || !verified.sub || !verified.email) {
    return null;
  }
  return verified;
}

export function attachSessionCookie(res: NextResponse, user: Omit<SessionUser, "iat" | "exp">) {
  const token = signPayload(user, SESSION_TTL_SECONDS);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookies(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isProd(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  res.cookies.set(OAUTH_TX_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isProd(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function attachOAuthTxCookie(res: NextResponse, tx: Omit<OAuthTransaction, "iat" | "exp">) {
  const token = signPayload(tx, OAUTH_TX_TTL_SECONDS);
  res.cookies.set(OAUTH_TX_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd(),
    sameSite: "lax",
    path: "/",
    maxAge: OAUTH_TX_TTL_SECONDS,
  });
}

export function readOAuthTxCookie(raw: string | undefined | null): OAuthTransaction | null {
  return verifySignedPayload<OAuthTransaction>(raw);
}
