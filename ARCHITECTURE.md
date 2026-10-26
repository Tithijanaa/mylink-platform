# MyLink AI — System Architecture Blueprint

> **Modern Multi-Tenant SaaS Architecture** built on **Next.js 15 (App Router)** and **Supabase (PostgreSQL BaaS)**.

---

## 1. High-Level Architecture Overview

MyLink AI is structured as a **Serverless Full-Stack Monorepo**. The frontend and backend run together inside the Next.js runtime, while Supabase provides database persistence, user authentication, and storage.

```mermaid
graph TD
    Client["Client Browser (React 19 / Tailwind CSS v4)"]

    subgraph NextJS["Next.js 15 Serverless Runtime"]
        subgraph FrontendLayer["Presentation Layer"]
            Dashboard["(dashboard) Pages: /ai, /compose, /campaigns, /accounts, /settings"]
            AuthPages["(auth) Pages: /login, /register, /auth/callback"]
            Components["Reusable UI: components/ui, components/billing, components/layout"]
        end

        subgraph BackendLayer["Serverless API Layer (src/app/api)"]
            APIBilling["/api/billing/* (Razorpay Orders, Subscriptions, Webhooks, Verification)"]
            APIAI["/api/ai/* (Post Generator, Hook Improver, Gemini Engine)"]
            APIAuth["/api/auth/* (LinkedIn OAuth 2.0, Organization Flow)"]
            APIPosts["/api/posts/* (Post CRUD, Scheduling, Status)"]
        end

        subgraph ServiceLayer["Business Logic Layer (src/lib/services)"]
            SubService["subscription.ts (Entitlements, Quotas, Expired Cycles)"]
            RzpService["razorpay.ts (Orders, Subscriptions, HMAC SHA-256)"]
            PubService["publisher.ts (LinkedIn API Posting, Media Attachments)"]
            AIAnalyzer["post-analyzer.ts (Gemini Prompts, Strip Markdown)"]
        end
    end

    subgraph ExternalServices["Third-Party & Cloud Services"]
        SupabaseDB[("Supabase PostgreSQL (Multi-Tenant RLS)")]
        SupabaseAuth["Supabase Auth (JWT, Session Management)"]
        SupabaseStorage["Supabase Storage (Post Media Images/Videos)"]
        Razorpay["Razorpay Gateway (₹299/mo Subscriptions & UPI)"]
        Gemini["Google Gemini 2.5 Flash AI API"]
        LinkedInAPI["LinkedIn REST API (UGC Posts, Org Pages)"]
    end

    %% Client Interactions
    Client -->|Renders Pages & UI| FrontendLayer
    Client -->|API Requests & Webhook Callbacks| BackendLayer

    %% Internal Next.js flows
    FrontendLayer -->|Server Actions & Fetch| BackendLayer
    BackendLayer -->|Executes Business Rules| ServiceLayer

    %% External Connections
    ServiceLayer -->|Encrypted SQL Queries (RLS / Admin)| SupabaseDB
    FrontendLayer -->|Session Tokens| SupabaseAuth
    ServiceLayer -->|API Calls (Basic Auth)| Razorpay
    ServiceLayer -->|AI Generation Calls| Gemini
    ServiceLayer -->|OAuth & Publish Requests| LinkedInAPI
    FrontendLayer -->|Direct Media Uploads| SupabaseStorage
```

---

## 2. Directory Structure Map

```text
mylink/
├── .env.local                    # Environment secrets (Razorpay, Supabase, LinkedIn, Gemini)
├── ARCHITECTURE.md               # System architectural blueprint (This document)
├── public/                       # Static public assets (Favicon, logo, preview videos)
├── supabase/
│   └── migrations/               # SQL schema migrations (Versioned database evolution)
│       ├── 20260823000000_initial_schema.sql
│       ├── 20261024000000_subscriptions_and_limits.sql
│       ├── 20261024140000_fix_recursive_rls_policies.sql
│       └── 20261025000000_razorpay_billing_system.sql
│
└── src/
    ├── app/                      # Next.js App Router (Pages, Layouts, API Routes)
    │   ├── (auth)/               # Unauthenticated auth pages (/login, /register)
    │   ├── (dashboard)/          # Protected app pages (/ai, /compose, /campaigns, /settings)
    │   │   ├── accounts/         # Social accounts connection & management
    │   │   ├── ai/               # AI Studio & LinkedIn Post Generator
    │   │   ├── analytics/        # Post impressions, clicks, performance graphs
    │   │   ├── calendar/         # Visual drag-and-drop posting calendar
    │   │   ├── campaigns/        # 30-Day strategic campaign engine
    │   │   ├── compose/          # LinkedIn post composer with live mobile preview
    │   │   ├── settings/         # Profile, timezone, workspace, subscription status
    │   │   └── layout.tsx        # Dashboard shell (Sidebar, Header, workspace resolver)
    │   │
    │   ├── api/                  # Backend Serverless API Endpoints
    │   │   ├── ai/               # /api/ai/generate (Gemini API integration & ledger)
    │   │   ├── auth/             # /api/auth/linkedin (OAuth initiation & callback)
    │   │   ├── billing/          # /api/billing/* (Razorpay checkout, verify, webhook)
    │   │   ├── posts/            # /api/posts/* (Create, update, delete, schedule posts)
    │   │   └── sync/             # /api/sync/posts (Sync posted metrics from LinkedIn)
    │   │
    │   ├── layout.tsx            # Root HTML layout & fonts (Inter/Outfit)
    │   ├── globals.css           # Tailwind CSS v4 styling & color tokens
    │   └── page.tsx              # Public landing page
    │
    ├── components/               # Frontend React Components
    │   ├── billing/              # UpgradeToProModal, pricing badges, receipts
    │   ├── composer/             # Post editor, hashtag tools, mobile preview
    │   ├── landing/              # Hero, feature carousels, testimonials, pricing
    │   ├── layout/               # Header, Sidebar, FloatingAIButton
    │   └── ui/                   # Reusable Design System (Button, Card, Dialog, Input, Avatar)
    │
    ├── lib/                      # Business Logic, Utilities & Integrations
    │   ├── ai/                   # Prompt engineering & LinkedIn viral hook templates
    │   ├── services/             # Core Services (razorpay.ts, subscription.ts, publisher.ts)
    │   ├── supabase/             # Supabase clients (client.ts for browser, server.ts for backend)
    │   ├── validation/           # Zod schemas for request validation
    │   └── utils.ts              # Formatting, Tailwind classes merge, LinkedIn markdown sanitizer
    │
    └── types/                    # Shared TypeScript interfaces & database types
        └── index.ts              # Post, Workspace, Profile, Subscription, Campaign interfaces
```

---

## 3. Key Subsystems & Execution Lifecycles

### Subsystem A: Razorpay Billing & Subscription Engine

MyLink AI supports both **Auto-Renewing Card Subscriptions** and **One-Time UPI 30-Day Passes** at ₹299/mo:

```mermaid
sequenceDiagram
    autonumber
    actor User as Creator
    participant UI as UpgradeModal (Browser)
    participant API as /api/billing/razorpay/create
    participant RZP as Razorpay Gateway
    participant VerifyAPI as /api/billing/razorpay/verify
    participant DB as Supabase PostgreSQL

    User->>UI: Clicks "Upgrade Pro (₹299)" (Selects Card or UPI)
    UI->>API: POST /api/billing/razorpay/create { type: "subscription" | "order" }
    API->>RZP: Creates Subscription (plan_TrppqJ8Ltl1d74) OR Order (amount: 29900)
    RZP-->>API: Returns subscription_id or order_id
    API-->>UI: Returns Checkout parameters
    UI->>RZP: Opens Razorpay Checkout Popup
    User->>RZP: Authorizes payment (Card / UPI GPay / PhonePe)
    RZP-->>UI: Returns razorpay_payment_id & signature
    UI->>VerifyAPI: POST /api/billing/razorpay/verify (Signature & Payment ID)
    VerifyAPI->>VerifyAPI: Validates HMAC-SHA256 signature
    VerifyAPI->>DB: Updates workspaces (plan: 'pro') & subscriptions (active, +30 days)
    VerifyAPI->>DB: Inserts record in payment_history ledger
    VerifyAPI-->>UI: { success: true, plan: "pro" }
    UI->>UI: Triggers confetti, broadcasts 'billing:refresh', turns to Pro
```

#### Webhook Lifecycle & Auto-Renewals (30 Days Later)
When Razorpay auto-charges a customer 30 days later:
1. Razorpay sends `subscription.charged` to `POST /api/billing/razorpay/webhook`.
2. Backend verifies `x-razorpay-signature` using `RAZORPAY_WEBHOOK_SECRET`.
3. Check `webhook_events` table: If event ID was already processed, immediately return `200 { duplicate: true }` (idempotency protection).
4. `renewSubscriptionPeriod()` extends `current_period_end` by another 30 days and logs the receipt to `payment_history`.

---

### Subsystem B: AI Content Studio & Real-Time Credit Meter

```mermaid
sequenceDiagram
    autonumber
    actor User as Creator
    participant Studio as AI Studio UI (/ai)
    participant API as /api/ai/generate
    participant Entitlements as subscription.ts
    participant Gemini as Google Gemini Flash 2.5
    participant DB as Supabase ai_generations

    User->>Studio: Types topic + selects format (e.g. Listicle, Bold)
    Studio->>API: POST /api/ai/generate { prompt, format, tone }
    API->>Entitlements: getWorkspaceEntitlements(workspace_id)
    Entitlements-->>API: { canGenerateAI: true, creditsRemaining: 8 }
    API->>Gemini: Generates optimized viral post & hooks
    Gemini-->>API: Returns generated content & tips
    API->>DB: Inserts row in ai_generations (Immutable usage ledger)
    API->>Entitlements: Re-fetches fresh updated credits
    API-->>Studio: { result, word_count, tips, credits: { remaining: 7, used: 3 } }
    Studio->>Studio: Displays generated post & updates credit meter
    Studio->>Studio: Broadcasts 'billing:refresh' event to update Header meter
```

---

### Subsystem C: Multi-Tenant Workspace Model

Every creator operates inside an isolated workspace:

```mermaid
erDiagram
    PROFILES ||--o{ WORKSPACE_MEMBERS : "belongs to"
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : "has members"
    WORKSPACES ||--o| SUBSCRIPTIONS : "has billing status"
    WORKSPACES ||--o{ PAYMENT_HISTORY : "payment receipts"
    WORKSPACES ||--o{ SOCIAL_ACCOUNTS : "connected profiles"
    WORKSPACES ||--o{ POSTS : "scheduled/published"
    WORKSPACES ||--o{ AI_GENERATIONS : "usage ledger"
    WORKSPACES ||--o{ CAMPAIGNS : "30-day plans"

    WORKSPACES {
        uuid id PK
        text name
        uuid owner_id
        text plan "free | pro"
        timestamptz created_at
    }

    SUBSCRIPTIONS {
        uuid id PK
        uuid workspace_id FK
        text plan "free | pro"
        text status "active | past_due | canceled"
        text payment_provider "razorpay"
        text razorpay_subscription_id
        text razorpay_payment_id
        timestamptz current_period_end
        int ai_credits_limit
        int max_social_accounts
    }

    PAYMENT_HISTORY {
        uuid id PK
        uuid workspace_id FK
        text payment_id UK
        int amount_paise
        text currency "INR"
        text status "captured | failed"
        text method "upi | card"
        timestamptz created_at
    }
```

- **Row Level Security (RLS)**: Enforces that queries executed by user tokens automatically filter by `workspace_id = auth.uid()` or membership check.
- **Admin Operations**: Background webhooks and credit verifications use `createAdminClient()` (Service Role) to bypass RLS and guarantee atomic data updates.

---

## 4. Developer Cheatsheet — "Where Do I Change..."

| I want to... | Look in this file |
| :--- | :--- |
| **Change Subscription Pricing / Plan ID** | [`.env.local`](file:///c:/Users/sangu/my%20projects/mylink/.env.local) (`RAZORPAY_PLAN_ID`), [`src/components/billing/upgrade-modal.tsx`](file:///c:/Users/sangu/my%20projects/mylink/src/components/billing/upgrade-modal.tsx) |
| **Change AI Prompts & Formatting Style** | [`src/lib/ai/post-analyzer.ts`](file:///c:/Users/sangu/my%20projects/mylink/src/lib/ai/post-analyzer.ts) |
| **Add a new Dashboard Page** | Create folder in [`src/app/(dashboard)/<new-page>/page.tsx`](file:///c:/Users/sangu/my%20projects/mylink/src/app/%28dashboard%29) |
| **Add or Modify Navigation Links** | [`src/components/layout/sidebar.tsx`](file:///c:/Users/sangu/my%20projects/mylink/src/components/layout/sidebar.tsx) |
| **Edit Header / Profile Dropdown** | [`src/components/layout/header.tsx`](file:///c:/Users/sangu/my%20projects/mylink/src/components/layout/header.tsx) |
| **Modify LinkedIn OAuth Permissions** | [`src/app/api/auth/linkedin/route.ts`](file:///c:/Users/sangu/my%20projects/mylink/src/app/api/auth/linkedin/route.ts) |
| **Handle a new Razorpay Webhook Event** | [`src/app/api/billing/razorpay/webhook/route.ts`](file:///c:/Users/sangu/my%20projects/mylink/src/app/api/billing/razorpay/webhook/route.ts) |
| **Add a new Database Table / Field** | Create migration in [`supabase/migrations/`](file:///c:/Users/sangu/my%20projects/mylink/supabase/migrations) |

---

## 5. Scaling Roadmap (From 7.5 to 10 / 10)

| Phase | Milestone | Actions |
| :--- | :--- | :--- |
| **Phase 1 (Current)** | **0 – 5,000 Paying Creators** | • Current Next.js App Router + Supabase RLS.<br>• Razorpay checkout with instant client verification.<br>• Real-time credit deduction ledger. |
| **Phase 2 (Growth)** | **5,000 – 50,000 Users** | • Add **Upstash Redis** for in-memory entitlement and credit caching (latency < 2ms).<br>• Add **Upstash QStash** or **Inngest** for bulletproof scheduled post publishing. |
| **Phase 3 (Enterprise)** | **50,000+ Users** | • Add **Sentry** for automatic exception tracing.<br>• Add **PostHog** for user funnel tracking and feature flags.<br>• Read-replica database scaling on Supabase. |
