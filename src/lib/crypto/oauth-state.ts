import crypto from "crypto";

export interface OAuthStatePayload {
  userId: string;
  workspaceId: string;
  appType?: "member" | "organization";
  mode?: string;
  reconnectAccountId?: string;
  timestamp: number;
}

function getOAuthSigningSecret(): string {
  const secret =
    process.env.ENCRYPTION_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXTAUTH_SECRET ||
    "mylink-oauth-csrf-state-default-secret-salt-2026";
  return secret;
}

/**
 * Creates a tamper-proof HMAC-SHA256 signed state parameter for OAuth CSRF protection.
 */
export function createSignedOAuthState(
  payload: Omit<OAuthStatePayload, "timestamp">
): string {
  const fullPayload: OAuthStatePayload = {
    ...payload,
    timestamp: Date.now(),
  };

  const payloadJson = JSON.stringify(fullPayload);
  const payloadBase64 = Buffer.from(payloadJson, "utf-8").toString("base64url");
  const secret = getOAuthSigningSecret();

  const signature = crypto
    .createHmac("sha256", secret)
    .update(payloadBase64)
    .digest("hex");

  return `${payloadBase64}.${signature}`;
}

/**
 * Verifies an HMAC-SHA256 signed state parameter and checks expiration (default 15 mins).
 * Throws an Error if tampered, missing, invalid signature, or expired.
 */
export function verifySignedOAuthState(
  stateParam: string,
  maxAgeMs: number = 15 * 60 * 1000
): OAuthStatePayload {
  if (!stateParam || typeof stateParam !== "string") {
    throw new Error("Missing or invalid state parameter");
  }

  const parts = stateParam.split(".");
  if (parts.length !== 2) {
    throw new Error("Malformed OAuth state token: expected signature");
  }

  const [payloadBase64, signature] = parts;
  const secret = getOAuthSigningSecret();

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payloadBase64)
    .digest("hex");

  const sigBuffer = Buffer.from(signature, "hex");
  const expectedSigBuffer = Buffer.from(expectedSignature, "hex");

  if (
    sigBuffer.length !== expectedSigBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedSigBuffer)
  ) {
    throw new Error("OAuth state signature verification failed (possible CSRF attack)");
  }

  let payload: OAuthStatePayload;
  try {
    const jsonStr = Buffer.from(payloadBase64, "base64url").toString("utf-8");
    payload = JSON.parse(jsonStr);
  } catch {
    throw new Error("Failed to decode OAuth state payload JSON");
  }

  if (!payload.userId || !payload.timestamp) {
    throw new Error("OAuth state payload missing required fields");
  }

  const age = Date.now() - payload.timestamp;
  if (age < 0 || age > maxAgeMs) {
    throw new Error("OAuth state token has expired. Please initiate login again.");
  }

  return payload;
}
