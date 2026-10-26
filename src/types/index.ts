export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type WorkspaceRole = "owner" | "admin" | "editor" | "viewer";
export type SocialAccountType = "member" | "organization";
export type SocialAccountStatus = "active" | "expired" | "revoked";
export type PostStatus = "draft" | "scheduled" | "publishing" | "published" | "failed";
export type MediaType = "image" | "video" | "document";
export type ScheduleStatus = "pending" | "processing" | "published" | "failed";
export type JobStatus = "queued" | "processing" | "completed" | "failed";
export type AIGenerationType = "generate" | "hook" | "tone" | "analyze" | "repurpose" | "expand";
export type ContentIdeaStatus = "idea" | "drafted" | "archived";
export type PatternType = "format" | "hook_style" | "length" | "timing" | "topic";

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  plan: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  created_at: string;
  profile?: Profile;
}

export interface SocialAccount {
  id: string;
  workspace_id: string;
  provider: string;
  account_type: SocialAccountType;
  provider_account_id: string;
  name: string;
  username: string | null;
  avatar_url: string | null;
  headline: string | null;
  access_token_encrypted?: string | null;
  refresh_token_encrypted?: string | null;
  expires_at: string | null;
  scopes: string[];
  status: SocialAccountStatus;
  created_at: string;
  updated_at: string;
}

export interface PostMedia {
  id: string;
  post_id: string;
  storage_path: string;
  media_type: MediaType;
  mime_type: string | null;
  file_size: number | null;
  width: number | null;
  height: number | null;
  duration: number | null;
  provider_asset_id: string | null;
  created_at: string;
  public_url?: string;
}

export type CampaignStatus = "draft" | "scheduled" | "active" | "completed" | "paused";

export interface Campaign {
  id: string;
  workspace_id: string;
  created_by: string | null;
  social_account_id: string | null;
  name: string;
  brief: string;
  website_url?: string | null;
  target_audience?: string | null;
  tone?: string | null;
  posting_mode: "weekdays" | "everyday" | "custom";
  custom_days?: number[];
  posting_time: string;
  start_date: string;
  end_date: string;
  status: CampaignStatus;
  total_posts: number;
  created_at: string;
  updated_at: string;
  social_account?: SocialAccount | null;
  posts?: Post[];
  stats?: {
    total: number;
    drafts: number;
    scheduled: number;
    published: number;
    failed: number;
  };
}

export interface Post {
  id: string;
  workspace_id: string;
  social_account_id: string | null;
  author_id: string | null;
  title: string | null;
  content: string;
  status: PostStatus;
  scheduled_at: string | null;
  published_at: string | null;
  provider_post_id: string | null;
  error_message: string | null;
  campaign_id?: string | null;
  campaign_day_number?: number | null;
  campaign_pillar?: string | null;
  campaign_archetype?: string | null;
  campaign_hook?: string | null;
  campaign_why_it_works?: string | null;
  campaign_image_prompt?: string | null;
  created_at: string;
  updated_at: string;
  media?: PostMedia[];
  social_account?: SocialAccount | null;
  analytics?: PostAnalytics | null;
}

export interface PostSchedule {
  id: string;
  post_id: string;
  social_account_id: string;
  scheduled_at: string;
  timezone: string;
  status: ScheduleStatus;
  attempt_count: number;
  last_attempt_at: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublishJob {
  id: string;
  post_id: string;
  social_account_id: string;
  job_type: string;
  status: JobStatus;
  attempts: number;
  locked_at: string | null;
  payload: Record<string, unknown>;
  result: Record<string, unknown> | null;
  error: string | null;
  created_at: string;
}

export interface PostAnalytics {
  id: string;
  post_id: string;
  social_account_id: string;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  engagement_rate: number;
  captured_at: string;
}

export interface AnalyticsSnapshot {
  id: string;
  workspace_id: string;
  date: string;
  total_impressions: number;
  total_engagements: number;
  posts_published: number;
  metrics_json: Record<string, unknown>;
  created_at: string;
}

export interface ContentIdea {
  id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  topic: string | null;
  angle: string | null;
  source: string | null;
  status: ContentIdeaStatus;
  created_at: string;
  updated_at: string;
}

export interface ContentPattern {
  id: string;
  workspace_id: string;
  pattern_type: PatternType;
  pattern_name: string;
  score: number;
  sample_count: number;
  metadata: {
    multiplier?: number;
    avg_impressions?: number;
    description?: string;
    actionable_tip?: string;
  };
  created_at: string;
}

export interface PostAnalysisScore {
  overall_score: number;
  hook_strength: number;
  curiosity_tension: number;
  specificity: number;
  originality: number;
  readability: number;
  professional_value: number;
  problems: string[];
  better_hooks: string[];
  improved_version: string;
}
