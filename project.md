# mylink — LinkedIn-First Content Operating System
> **Core Loop:** Discover → Analyze → Create → Design → Approve → Schedule → Publish → Measure → Learn

---

## 1. Executive Summary & Vision
`mylink` is a high-performance LinkedIn Content Operating System designed for founders, creators, executives, and agencies. Rather than functioning as a plain scheduler, `mylink` combines:
- **Multi-tenant Workspace Architecture** (supporting personal profiles & company pages)
- **Zero-downtime Serverless Background Engine** (pg_cron + pgmq + Supabase Edge Functions)
- **Interactive Live-Preview Composer** (text, images, multi-image, documents/carousels, video)
- **Deep Content Intelligence & AI Analyzer** (hook scoring, readability, winning pattern detection)
- **Robust Analytics Snapshots** (historical tracking, engagement breakdown, conversion metrics)

---

## 2. System Architecture & Tech Stack

```mermaid
graph TD
    Client[Next.js 16+ App Router Client] -->|Auth / Queries| SupabaseClient[Supabase Client + RLS]
    Client -->|API Actions| NextAPI[Next.js Server Actions / API Routes]
    
    subgraph Supabase Cloud Platform
        Auth[Supabase Auth]
        DB[(PostgreSQL 17+ with RLS)]
        Storage[Supabase Storage - Media Bucket]
        Vault[Supabase Vault / Encrypted Secrets]
        Cron[pg_cron Scheduler - Every Min]
        Queue[pgmq Queue - publish_queue]
        
        Cron -->|pg_net trigger| DispatcherEdge[scheduler-dispatcher Edge Function]
        DispatcherEdge -->|Enqueues due posts| Queue
        Queue -->|Consumes job| WorkerEdge[publish-worker Edge Function]
        
        WorkerEdge -->|Fetches Decrypted Tokens| Vault
        WorkerEdge -->|Fetches Media Assets| Storage
        WorkerEdge -->|Updates Post Status| DB
    end
    
    subgraph External APIs
        WorkerEdge -->|Uploads Media & Creates Post| LinkedInAPI[LinkedIn Posts & Media API]
        AnalyticsEdge[analytics-sync Edge Function] -->|Pulls Metrics| LinkedInAPI
        AIEdge[ai-generate & post-analyzer] -->|LLM Pipeline| LLMProvider[Gemini / AI Provider]
    end
```

### Technology Matrix
| Layer | Technology | Rationale |
|---|---|---|
| **Frontend Framework** | Next.js 16+ (App Router) + TypeScript | Modern React 19, Server Components, Route Handlers |
| **Styling & UI Components** | Tailwind CSS + Lucide Icons + Radix UI / Shadcn | Accessible, responsive, lightning-fast UI |
| **State & Data Fetching** | TanStack Query v5 + React Hook Form + Zod | Strict schema validation, optimistic UI updates |
| **Database & Auth** | Supabase PostgreSQL 17 + Supabase Auth + RLS | Multi-tenant isolation, row-level security |
| **Scheduling Engine** | pg_cron + pg_net + pgmq | Serverless, zero-maintenance, highly reliable queueing |
| **Background Processing** | Supabase Edge Functions (Deno / TypeScript) | Isolated server-side execution, direct LinkedIn API integration |
| **Media Storage** | Supabase Storage (Private Buckets + Signed URLs) | Secure workspace-isolated asset hosting |
| **Social API** | LinkedIn REST API (Posts API v2026+) | `w_member_social` & `w_organization_social` |

---

## 3. Database Schema & Multi-Tenant Design

### Core Tables Summary
1. `profiles`: User account data (`id`, `email`, `name`, `avatar_url`, `timezone`).
2. `workspaces`: Tenant workspace (`id`, `name`, `owner_id`, `plan`, `created_at`).
3. `workspace_members`: Access roles (`workspace_id`, `user_id`, `role`: `owner` | `admin` | `editor` | `viewer`).
4. `social_accounts`: Connected channels (`workspace_id`, `provider`, `account_type`: `member` | `organization`, `provider_account_id`, `name`, `avatar_url`, `access_token_encrypted`, `refresh_token_encrypted`, `expires_at`, `scopes`, `status`).
5. `posts`: Content records (`workspace_id`, `social_account_id`, `author_id`, `content`, `title`, `status`: `draft` | `scheduled` | `publishing` | `published` | `failed`, `scheduled_at`, `published_at`, `provider_post_id`).
6. `post_media`: Media attachments (`post_id`, `storage_path`, `media_type`, `mime_type`, `width`, `height`, `duration`, `provider_asset_id`).
7. `post_schedules`: Schedule instances with retry metadata (`post_id`, `social_account_id`, `scheduled_at`, `timezone`, `status`, `attempt_count`, `error_message`).
8. `publish_jobs`: pgmq job sync tracking (`post_id`, `social_account_id`, `job_type`, `status`, `attempts`, `locked_at`, `payload`, `result`, `error`).
9. `post_analytics`: Current post engagement (`post_id`, `social_account_id`, `impressions`, `likes`, `comments`, `shares`, `clicks`, `engagement_rate`).
10. `analytics_snapshots`: Time-series engagement metrics over time.
11. `ai_generations`: History of prompts, transformations, tokens used.
12. `content_ideas`: Idea repository and scratchpad.
13. `content_patterns`: Algorithmic patterns discovered from analytics.

---

## 4. End-to-End Phased Roadmap

Each phase delivers a complete full-stack vertical slice (Database + Edge/Backend + Frontend UI + Verification):

- **Phase 0: Environment, Supabase Project Setup & Security Config**
- **Phase 1: Multi-Tenant Foundation & Auth Slice**
- **Phase 2: LinkedIn OAuth & Multi-Account Management**
- **Phase 3: Unified Post Composer & Media Storage Pipeline**
- **Phase 4: Scheduling Engine (pg_cron + pgmq) & Interactive Calendar**
- **Phase 5: LinkedIn Publishing Engine (Text, Image, Carousel Document, Video)**
- **Phase 6: Performance Analytics & Historical Sync Engine**
- **Phase 7: AI Writer & Multi-Dimensional Post Analyzer**
- **Phase 8: Content Intelligence Engine & Winning Pattern Detection**

---

## 5. Security & Isolation Guidelines
- **Row-Level Security (RLS)**: Enforced on all DB tables based on `workspace_members`.
- **Encrypted Token Storage**: OAuth tokens stored encrypted using server-side keys; never sent to frontend.
- **Storage Isolation**: Assets stored in `/workspaces/{workspace_id}/media/...` with workspace validation.
- **API Boundary**: LinkedIn publishing, token refresh, and AI orchestration handled exclusively via Edge Functions.
