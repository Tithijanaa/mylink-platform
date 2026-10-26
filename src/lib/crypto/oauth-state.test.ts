import { describe, it, expect } from "vitest";
import { createSignedOAuthState, verifySignedOAuthState } from "./oauth-state";

describe("OAuth State Security & Tamper Detection", () => {
  const samplePayload = {
    userId: "usr_12345_abcde",
    workspaceId: "ws_67890_fghij",
    appType: "member" as const,
    mode: "connect",
  };

  it("creates and verifies a signed OAuth state token", () => {
    const token = createSignedOAuthState(samplePayload);
    expect(token).toContain(".");

    const verified = verifySignedOAuthState(token);
    expect(verified.userId).toBe(samplePayload.userId);
    expect(verified.workspaceId).toBe(samplePayload.workspaceId);
    expect(verified.appType).toBe("member");
    expect(typeof verified.timestamp).toBe("number");
  });

  it("rejects tampered payload content", () => {
    const token = createSignedOAuthState(samplePayload);
    const [_payloadB64, signature] = token.split(".");

    // Tamper with base64 payload
    const tamperedPayload = Buffer.from(
      JSON.stringify({ ...samplePayload, userId: "hacker_attacker_id", timestamp: Date.now() })
    ).toString("base64url");

    const tamperedToken = `${tamperedPayload}.${signature}`;

    expect(() => verifySignedOAuthState(tamperedToken)).toThrow(
      /signature verification failed/i
    );
  });

  it("rejects an expired state token", () => {
    const token = createSignedOAuthState(samplePayload);

    // Simulate verification with 0ms allowed lifetime
    expect(() => verifySignedOAuthState(token, -1)).toThrow(/expired/i);
  });

  it("rejects garbage non-token strings", () => {
    expect(() => verifySignedOAuthState("not-a-valid-token")).toThrow();
  });

  it("rejects unsigned legacy base64url JSON state tokens without a signature", () => {
    const unsignedPayload = Buffer.from(
      JSON.stringify({ ...samplePayload, timestamp: Date.now() })
    ).toString("base64url");

    expect(() => verifySignedOAuthState(unsignedPayload)).toThrow(
      /Malformed OAuth state token: expected signature/i
    );
  });
});
