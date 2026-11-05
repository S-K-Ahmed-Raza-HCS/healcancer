import crypto from "crypto";

export interface SessionTokenPayload {
  sub: string;
  email: string;
  role: string;
  name?: string;
  country?: string;
  mustChangePassword?: boolean;
  patientId?: string;
  exp: number;
  iat?: number;
  iss?: string;
}

const DEFAULT_DEV_JWT_SECRET = "dev_jwt_secret_healcancer_2026_local_test_key_only";

export const KNOWN_INSECURE_SECRETS = new Set([
  DEFAULT_DEV_JWT_SECRET,
  "secret",
  "changeme",
  "password",
  "jwt_secret",
  "1234567890",
  "test_secret",
  "dev_secret",
]);

/**
 * Returns true if running in a production environment.
 */
export function isProductionEnvironment(): boolean {
  const env = (process.env.NODE_ENV || process.env.ENVIRONMENT || process.env.APP_ENV || "").toLowerCase();
  return env === "production";
}

/**
 * Validates whether a given secret meets security requirements for the current environment.
 * In production: must be present, non-blank, >= 32 characters, and not in known insecure list.
 * Never prints or leaks secret values.
 */
export function isValidJwtSecret(secret?: string | null): boolean {
  if (!secret || typeof secret !== "string" || secret.trim() === "") {
    return false;
  }
  if (isProductionEnvironment()) {
    if (secret.length < 32 || KNOWN_INSECURE_SECRETS.has(secret)) {
      return false;
    }
  }
  return true;
}

/**
 * Returns the trusted JWT secret configured for the application.
 * Kept strictly on the server and never exposed to client bundles.
 * 
 * In production:
 * - Fails closed (returns empty string) if JWT_SECRET is absent, blank, <32 chars, or a known default.
 * - Never introduces a hardcoded fallback for production.
 */
export function getJwtSecret(): string {
  const configuredSecret = process.env.JWT_SECRET?.trim() || "";

  if (isProductionEnvironment()) {
    if (!configuredSecret || configuredSecret.length < 32 || KNOWN_INSECURE_SECRETS.has(configuredSecret)) {
      return "";
    }
    return configuredSecret;
  }

  return configuredSecret || DEFAULT_DEV_JWT_SECRET;
}

/**
 * Cryptographically verifies an HMAC-SHA256 (HS256) session token.
 * 
 * Enforces:
 * 1. Fails closed if the secret is absent, blank, or insecure in production.
 * 2. Exactly 3 dot-separated parts (header.payload.signature).
 * 3. Header algorithm is strictly 'HS256' and type is 'JWT'.
 * 4. Timing-safe cryptographic HMAC-SHA256 signature verification with trusted secret.
 * 5. Token expiration validation (exp > now).
 * 6. Required claims validation (sub, email, role).
 * 
 * Returns the verified payload or null if verification fails for any reason.
 */
export function verifySessionToken(
  token: string | undefined | null,
  secret: string = getJwtSecret()
): SessionTokenPayload | null {
  if (!token || typeof token !== "string" || !secret || secret.trim() === "") {
    return null;
  }

  // In production, reject default or weak secrets
  if (isProductionEnvironment()) {
    if (secret.length < 32 || KNOWN_INSECURE_SECRETS.has(secret)) {
      return null;
    }
  }

  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return null;
  }

  const [headerB64, payloadB64, sigB64] = parts;

  try {
    // 1. Verify header claims
    const headerJson = Buffer.from(headerB64, "base64url").toString("utf-8");
    const header = JSON.parse(headerJson);
    if (!header || header.alg !== "HS256" || (header.typ && header.typ !== "JWT")) {
      return null;
    }

    // 2. Cryptographically verify signature using constant-time comparison
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(`${headerB64}.${payloadB64}`)
      .digest();

    const providedSig = Buffer.from(sigB64, "base64url");
    if (
      expectedSig.length !== providedSig.length ||
      !crypto.timingSafeEqual(expectedSig, providedSig)
    ) {
      return null;
    }

    // 3. Parse payload and enforce required claims
    const payloadJson = Buffer.from(payloadB64, "base64url").toString("utf-8");
    const payload: SessionTokenPayload = JSON.parse(payloadJson);

    if (!payload || typeof payload !== "object") {
      return null;
    }

    // Required claims check
    if (!payload.sub || typeof payload.sub !== "string" || payload.sub.trim() === "") {
      return null;
    }
    if (!payload.email || typeof payload.email !== "string" || payload.email.trim() === "") {
      return null;
    }
    if (!payload.role || typeof payload.role !== "string" || payload.role.trim() === "") {
      return null;
    }

    // Expiration check
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || typeof payload.exp !== "number" || payload.exp <= now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Utility function to generate a valid signed session token for testing.
 */
export function createSyntheticSessionToken(
  payload: Partial<SessionTokenPayload> & { sub: string; email: string; role: string },
  secret: string = getJwtSecret(),
  options?: { expiresInSeconds?: number; customHeader?: Record<string, unknown> }
): string {
  if (!secret || secret.trim() === "") {
    throw new Error("Cannot create synthetic session token: secret is required and must not be empty");
  }

  const now = Math.floor(Date.now() / 1000);
  const exp = now + (options?.expiresInSeconds ?? 3600);

  const fullPayload: SessionTokenPayload = {
    exp,
    iat: now,
    iss: "healcancer-backend",
    ...payload,
  };

  const header = options?.customHeader ?? { alg: "HS256", typ: "JWT" };

  const headerB64 = Buffer.from(JSON.stringify(header)).toString("base64url");
  const payloadB64 = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");

  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest("base64url");

  return `${headerB64}.${payloadB64}.${sig}`;
}
