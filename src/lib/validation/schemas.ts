import { z } from "zod";

/**
 * AI Content Analysis request schema
 */
export const aiAnalyzeSchema = z.object({
  content: z
    .string({
      error: "Post content string is required",
    })
    .min(1, "Post content is required")
    .max(10000, "Content cannot exceed 10,000 characters"),
});

export type AIAnalyzeInput = z.infer<typeof aiAnalyzeSchema>;

/**
 * AI Content Generation request schema
 */
export const aiGenerateSchema = z.object({
  prompt: z
    .string({
      error: "Prompt or topic is required",
    })
    .min(1, "Prompt cannot be empty")
    .max(5000, "Prompt exceeds 5,000 characters"),
  type: z
    .enum(["variations", "generate", "expand", "hook", "cta"])
    .default("variations"),
  format: z.string().max(100).default("Hook-Story-CTA"),
  tone: z.string().max(100).default("Bold"),
  workspace_id: z.string().uuid().optional(),
});

export type AIGenerateInput = z.infer<typeof aiGenerateSchema>;

/**
 * Campaign Generation request schema
 */
export const campaignGenerateSchema = z.object({
  topic: z
    .string({
      error: "Campaign topic is required",
    })
    .min(1, "Campaign topic is required")
    .max(2000, "Topic exceeds maximum length"),
  target_audience: z
    .string({
      error: "Target audience is required",
    })
    .min(1, "Target audience is required")
    .max(1000),
  posts_count: z.number().int().min(1).max(365).optional(),
  posting_frequency: z
    .enum(["daily", "every_two_days", "three_per_week", "weekly"])
    .optional(),
  tone: z.string().max(100).optional(),
  website_url: z.string().url().optional().or(z.literal("")),
  date_range: z
    .object({
      start: z.string(),
      end: z.string(),
    })
    .optional(),
});

export type CampaignGenerateInput = z.infer<typeof campaignGenerateSchema>;

/**
 * Campaign Post Edit / Update schema
 */
export const campaignPostUpdateSchema = z.object({
  content: z.string().min(1, "Content cannot be empty").max(3000).optional(),
  scheduled_at: z.string().optional().nullable(),
  status: z.enum(["draft", "scheduled", "published", "failed"]).optional(),
  suggested_image_prompt: z.string().max(1000).optional().nullable(),
  day_offset: z.number().int().min(0).max(365).optional(),
});

export type CampaignPostUpdateInput = z.infer<typeof campaignPostUpdateSchema>;

/**
 * Post Create / Compose schema
 */
export const postCreateSchema = z.object({
  content: z
    .string({
      error: "Post content is required",
    })
    .min(1, "Post content cannot be empty")
    .max(3000, "LinkedIn maximum limit is 3,000 characters"),
  social_account_id: z.string().uuid("Invalid social account ID"),
  workspace_id: z.string().uuid("Invalid workspace ID"),
  status: z.enum(["draft", "scheduled", "published"]).default("draft"),
  scheduled_at: z.string().datetime().optional().nullable(),
});

export type PostCreateInput = z.infer<typeof postCreateSchema>;
