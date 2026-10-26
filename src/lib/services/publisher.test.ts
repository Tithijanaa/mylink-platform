import { describe, it, expect, vi, beforeEach } from "vitest";
import { publishPostById } from "./publisher";

vi.mock("@/lib/integrations/linkedin/posts", () => ({
  createLinkedInPost: vi.fn().mockResolvedValue({ id: "urn:li:share:99999" }),
}));

vi.mock("@/lib/integrations/linkedin/media", () => ({
  initializeMediaUpload: vi.fn(),
  uploadMediaBinary: vi.fn(),
}));

vi.mock("@/lib/crypto/encryption", () => ({
  decryptToken: vi.fn((token: string) => token ? `decrypted_${token}` : null),
}));

describe("Publisher Service - Atomic Transitions & Concurrency Guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns immediately without publishing if post is already published", async () => {
    const mockPost = {
      id: "post-1",
      status: "published",
      provider_post_id: "urn:li:share:12345",
      social_account: {
        id: "acc-1",
        access_token_encrypted: "token-1",
        provider_account_id: "123",
        account_type: "member",
      },
      media: [],
    };

    const mockSupabase: any = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: mockPost, error: null }),
          })),
        })),
      })),
    };

    const { createLinkedInPost } = await import("@/lib/integrations/linkedin/posts");

    const result = await publishPostById(mockSupabase, "post-1");

    expect(result.success).toBe(true);
    expect(result.providerPostId).toBe("urn:li:share:12345");
    expect(createLinkedInPost).not.toHaveBeenCalled();
  });

  it("prevents duplicate publication when atomic lock claim fails (concurrent worker active)", async () => {
    const mockPost = {
      id: "post-2",
      status: "scheduled",
      social_account: {
        id: "acc-1",
        access_token_encrypted: "token-1",
        provider_account_id: "123",
        account_type: "member",
      },
      media: [],
    };

    // First select succeeds
    // Update (claim lock) returns null because concurrent worker changed status to 'publishing'
    // Second select reveals status is 'publishing'
    const maybeSingleMock = vi.fn()
      .mockResolvedValueOnce({ data: mockPost, error: null })
      .mockResolvedValueOnce({
        data: { id: "post-2", status: "publishing", provider_post_id: null },
        error: null,
      });

    const mockSupabase: any = {
      from: vi.fn((table: string) => {
        if (table === "posts") {
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                maybeSingle: maybeSingleMock,
              })),
            })),
            update: vi.fn(() => ({
              eq: vi.fn(() => ({
                in: vi.fn(() => ({
                  select: vi.fn(() => ({
                    // Lock failed to claim (0 rows updated)
                    maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
                  })),
                })),
              })),
            })),
          };
        }
        return {};
      }),
    };

    const { createLinkedInPost } = await import("@/lib/integrations/linkedin/posts");

    await expect(publishPostById(mockSupabase, "post-2")).rejects.toThrow(
      /Concurrent publication prevented/i
    );

    expect(createLinkedInPost).not.toHaveBeenCalled();
  });

  it("completes publication and updates status when lock claim succeeds", async () => {
    const mockPost = {
      id: "post-3",
      status: "scheduled",
      content: "Hello LinkedIn!",
      social_account: {
        id: "acc-1",
        access_token_encrypted: "token-1",
        provider_account_id: "123",
        account_type: "member",
      },
      media: [],
    };

    const updateCalls: any[] = [];
    const mockSupabase: any = {
      from: vi.fn((table: string) => {
        if (table === "posts") {
          return {
            select: vi.fn(() => ({
              eq: vi.fn(() => ({
                maybeSingle: vi.fn().mockResolvedValue({ data: mockPost, error: null }),
              })),
            })),
            update: vi.fn((data: any) => {
              updateCalls.push(data);
              return {
                eq: vi.fn(() => ({
                  in: vi.fn(() => ({
                    select: vi.fn(() => ({
                      maybeSingle: vi.fn().mockResolvedValue({
                        data: { id: "post-3", status: "publishing" },
                        error: null,
                      }),
                    })),
                  })),
                })),
              };
            }),
          };
        }
        if (table === "post_schedules") {
          return {
            update: vi.fn(() => ({
              eq: vi.fn().mockResolvedValue({ data: null, error: null }),
            })),
          };
        }
        if (table === "post_analytics") {
          return {
            upsert: vi.fn().mockResolvedValue({ data: null, error: null }),
          };
        }
        return {};
      }),
    };

    const result = await publishPostById(mockSupabase, "post-3");

    expect(result.success).toBe(true);
    expect(result.providerPostId).toBe("urn:li:share:99999");
    // Verify first update was lock claim ('publishing') and subsequent was final ('published')
    expect(updateCalls[0].status).toBe("publishing");
    expect(updateCalls[1].status).toBe("published");
  });
});
