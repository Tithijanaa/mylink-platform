import { describe, it, expect } from "vitest";
import { encryptToken, decryptToken } from "./encryption";

describe("Token Encryption (AES-256-GCM)", () => {
  it("encrypts and decrypts tokens successfully", () => {
    const rawToken = "AQV1234567890_LinkedInSecureToken_ABCDEF!";
    const encrypted = encryptToken(rawToken);

    expect(encrypted).toMatch(/^enc:v1:[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]+$/);
    expect(encrypted).not.toContain(rawToken);

    const decrypted = decryptToken(encrypted);
    expect(decrypted).toBe(rawToken);
  });

  it("handles null and undefined gracefully", () => {
    expect(decryptToken(null)).toBeNull();
    expect(decryptToken(undefined)).toBeNull();
    expect(decryptToken("")).toBeNull();
  });

  it("returns legacy unencrypted tokens directly for backward compatibility", () => {
    const legacyToken = "AQV_legacy_plain_token_string_without_encryption";
    const result = decryptToken(legacyToken);
    expect(result).toBe(legacyToken);
  });

  it("produces distinct ciphertexts for identical plaintexts (random IV)", () => {
    const token = "my-same-token";
    const enc1 = encryptToken(token);
    const enc2 = encryptToken(token);

    expect(enc1).not.toBe(enc2);
    expect(decryptToken(enc1)).toBe(token);
    expect(decryptToken(enc2)).toBe(token);
  });

  it("throws error if encrypted payload was tampered with", () => {
    const token = "super-sensitive-token";
    const encrypted = encryptToken(token);
    const parts = encrypted.split(":");
    // Tamper with the ciphertext
    const tampered = `${parts[0]}:${parts[1]}:${parts[2]}:${parts[3]}:${parts[4] ? parts[4] : "bad"}`.slice(0, -2) + "ff";

    expect(() => decryptToken(tampered)).toThrow();
  });
});
