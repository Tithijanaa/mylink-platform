import { describe, it, expect } from "vitest";
import {
  aiAnalyzeSchema,
  aiGenerateSchema,
  campaignGenerateSchema,
  postCreateSchema,
} from "./schemas";

describe("Validation Schemas", () => {
  describe("aiAnalyzeSchema", () => {
    it("accepts valid post content", () => {
      const res = aiAnalyzeSchema.safeParse({ content: "This is a great post about leadership." });
      expect(res.success).toBe(true);
    });

    it("rejects empty post content", () => {
      const res = aiAnalyzeSchema.safeParse({ content: "" });
      expect(res.success).toBe(false);
    });
  });

  describe("aiGenerateSchema", () => {
    it("accepts valid prompt and applies defaults", () => {
      const res = aiGenerateSchema.safeParse({ prompt: "How to scale B2B SaaS" });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.format).toBe("Hook-Story-CTA");
        expect(res.data.tone).toBe("Bold");
        expect(res.data.type).toBe("variations");
      }
    });

    it("rejects missing prompt", () => {
      const res = aiGenerateSchema.safeParse({});
      expect(res.success).toBe(false);
    });
  });

  describe("campaignGenerateSchema", () => {
    it("validates campaign topic and audience", () => {
      const res = campaignGenerateSchema.safeParse({
        topic: "Product Launch 2026",
        target_audience: "Tech Founders and CTOs",
        posts_count: 7,
      });
      expect(res.success).toBe(true);
    });

    it("rejects missing target audience", () => {
      const res = campaignGenerateSchema.safeParse({
        topic: "Product Launch 2026",
      });
      expect(res.success).toBe(false);
    });
  });

  describe("postCreateSchema", () => {
    it("rejects content exceeding LinkedIn limit (3000 chars)", () => {
      const res = postCreateSchema.safeParse({
        content: "A".repeat(3001),
        social_account_id: "00000000-0000-0000-0000-000000000000",
        workspace_id: "00000000-0000-0000-0000-000000000000",
      });
      expect(res.success).toBe(false);
    });

    it("accepts valid post creation data", () => {
      const res = postCreateSchema.safeParse({
        content: "Hello LinkedIn network!",
        social_account_id: "00000000-0000-0000-0000-000000000000",
        workspace_id: "00000000-0000-0000-0000-000000000000",
      });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.status).toBe("draft");
      }
    });
  });
});
