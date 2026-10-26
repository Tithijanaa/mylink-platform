import crypto from "crypto";

const ENCRYPTION_PREFIX = "enc:v1:";

function getEncryptionSecret(): string {
  return (
    process.env.TOKEN_ENCRYPTION_KEY ||
    process.env.ENCRYPTION_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXTAUTH_SECRET ||
    "mylink-token-encryption-salt-secret-key-32b"
  );
}

function getKey(): Buffer {
  return crypto.createHash("sha256").update(getEncryptionSecret()).digest();
}

/**
 * Encrypts a sensitive string (such as an OAuth access or refresh token)
 * using AES-256-GCM authenticated encryption.
 */
export function encryptToken(plaintext: string): string {
  if (!plaintext) return "";

  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf-8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return `${ENCRYPTION_PREFIX}${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Decrypts an encrypted token.
 * If the value is not prefixed with `enc:v1:`, it is treated as a legacy
 * unencrypted token and returned as-is for backward compatibility.
 */
export function decryptToken(ciphertext: string | null | undefined): string | null {
  if (!ciphertext) return null;

  // Backward compatibility: If token was saved as plaintext prior to encryption hardening
  if (!ciphertext.startsWith(ENCRYPTION_PREFIX)) {
    return ciphertext;
  }

  const payload = ciphertext.slice(ENCRYPTION_PREFIX.length);
  const parts = payload.split(":");

  if (parts.length !== 3) {
    throw new Error("Invalid encrypted token format");
  }

  const [ivHex, authTagHex, encryptedHex] = parts;
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");

  const key = getKey();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  try {
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString("utf-8");
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "integrity check failed";
    throw new Error(`Token decryption failed: ${message}`);
  }
}
