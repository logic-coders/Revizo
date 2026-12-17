import crypto from "node:crypto";
import {
  GOOGLE_ISSUERS,
  GOOGLE_JWKS_ENDPOINT,
  getGoogleOAuthConfig,
} from "./config";

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
  return Buffer.from(padded, "base64");
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generatePkceAndState() {
  const state = toBase64Url(crypto.randomBytes(32));
  const nonce = toBase64Url(crypto.randomBytes(32));
  const codeVerifier = toBase64Url(crypto.randomBytes(32));
  const codeChallenge = toBase64Url(
    crypto.createHash("sha256").update(codeVerifier).digest()
  );

  return { state, nonce, codeVerifier, codeChallenge };
}

export function signPayload<T extends object>(payload: T, ttlSeconds: number): string {
  const { authSecret } = getGoogleOAuthConfig();
  if (!authSecret) {
    throw new Error("AUTH_SECRET is not configured");
  }

  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };

  const encodedHeader = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const encodedPayload = toBase64Url(JSON.stringify(fullPayload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const signature = toBase64Url(
    crypto.createHmac("sha256", authSecret).update(signingInput).digest()
  );

  return `${signingInput}.${signature}`;
}

export function verifySignedPayload<T extends { iat?: number; exp?: number }>(
  token: string | undefined | null
): T | null {
  if (!token) return null;
  const { authSecret } = getGoogleOAuthConfig();
  if (!authSecret) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSig] = parts;
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const expectedSig = toBase64Url(
    crypto.createHmac("sha256", authSecret).update(signingInput).digest()
  );

  if (!safeEqualString(encodedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(fromBase64Url(encodedPayload).toString("utf8")) as T;
    const now = Math.floor(Date.now() / 1000);
    if (typeof parsed.exp !== "number" || parsed.exp <= now) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface GoogleJwk extends crypto.JsonWebKey {
  kid: string;
  alg?: string;
  use?: string;
}

let cachedJwks: { keys: GoogleJwk[]; fetchedAt: number } | null = null;
const JWKS_CACHE_MS = 60 * 60 * 1000; // 1 hour

async function getGoogleJwks(forceRefresh = false): Promise<GoogleJwk[]> {
  if (!forceRefresh && cachedJwks && Date.now() - cachedJwks.fetchedAt < JWKS_CACHE_MS) {
    return cachedJwks.keys;
  }

  const res = await fetch(GOOGLE_JWKS_ENDPOINT, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch Google JWKS: ${res.status}`);
  }

  const data = (await res.json()) as { keys?: GoogleJwk[] };
  if (!data.keys || !Array.isArray(data.keys)) {
    throw new Error("Invalid Google JWKS payload");
  }

  cachedJwks = { keys: data.keys, fetchedAt: Date.now() };
  return data.keys;
}

export interface VerifiedGoogleClaims {
  sub: string;
  email: string;
  email_verified: boolean;
  name: string;
  picture?: string;
  iss: string;
  aud: string;
  exp: number;
  iat: number;
  nonce?: string;
}

export async function verifyGoogleIdToken(
  idToken: string,
  expectedNonce: string
): Promise<VerifiedGoogleClaims> {
  const { clientId } = getGoogleOAuthConfig();
  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID is not configured");
  }

  const parts = idToken.split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed Google ID token");
  }

  const [encodedHeader, encodedPayload, encodedSig] = parts;
  const header = JSON.parse(fromBase64Url(encodedHeader).toString("utf8")) as {
    alg?: string;
    kid?: string;
  };

  if (header.alg !== "RS256" || !header.kid) {
    throw new Error("Unsupported Google ID token algorithm or missing kid");
  }

  let keys = await getGoogleJwks(false);
  let matchingJwk = keys.find((k) => k.kid === header.kid);
  if (!matchingJwk) {
    // Handle key rotation by refreshing JWKS once
    keys = await getGoogleJwks(true);
    matchingJwk = keys.find((k) => k.kid === header.kid);
  }
  if (!matchingJwk) {
    throw new Error("No matching Google public key found for ID token");
  }

  const publicKey = crypto.createPublicKey({ key: matchingJwk, format: "jwk" });
  const signingInput = Buffer.from(`${encodedHeader}.${encodedPayload}`, "utf8");
  const signatureBytes = fromBase64Url(encodedSig);

  const validSignature = crypto.verify("RSA-SHA256", signingInput, publicKey, signatureBytes);
  if (!validSignature) {
    throw new Error("Invalid Google ID token signature");
  }

  const claims = JSON.parse(
    fromBase64Url(encodedPayload).toString("utf8")
  ) as VerifiedGoogleClaims;

  const now = Math.floor(Date.now() / 1000);
  if (!claims.iss || !GOOGLE_ISSUERS.has(claims.iss)) {
    throw new Error("Invalid Google ID token issuer");
  }
  if (claims.aud !== clientId) {
    throw new Error("Invalid Google ID token audience");
  }
  if (typeof claims.exp !== "number" || claims.exp <= now - 30) {
    throw new Error("Google ID token has expired");
  }
  if (!claims.nonce || !safeEqualString(claims.nonce, expectedNonce)) {
    throw new Error("Google ID token nonce mismatch");
  }
  if (!claims.sub || typeof claims.sub !== "string") {
    throw new Error("Missing verified Google subject (sub)");
  }
  if (!claims.email || claims.email_verified !== true) {
    throw new Error("Google account email is not verified");
  }

  return claims;
}
