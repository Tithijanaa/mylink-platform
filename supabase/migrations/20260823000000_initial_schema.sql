-- ==========================================================
-- mylink: Comprehensive Initial Schema Migration
-- LinkedIn-First Content Operating System
-- ==========================================================

-- Enable Core Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles Table (Extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT,
    avatar_url TEXT,
    timezone TEXT DEFAULT 'UTC',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Workspaces Table (Multi-tenant container)
CREATE TABLE IF NOT EXISTS public.workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'agency', 'enterprise')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Workspace Members (Role-based access)
CREATE TABLE IF NOT EXISTS public.workspace_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('owner', 'admin', 'editor', 'viewer')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, user_id)
);

-- 4. Social Accounts (LinkedIn Member & Organization accounts)
CREATE TABLE IF NOT EXISTS public.social_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    provider TEXT NOT NULL DEFAULT 'linkedin',
    account_type TEXT NOT NULL CHECK (account_type IN ('member', 'organization')),
    provider_account_id TEXT NOT NULL,
    name TEXT NOT NULL,
    username TEXT,
    avatar_url TEXT,
    headline TEXT,
    access_token_encrypted TEXT,
    refresh_token_encrypted TEXT,
    expires_at TIMESTAMPTZ,
    scopes TEXT[] DEFAULT ARRAY['w_member_social']::TEXT[],
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, provider_account_id)
);

-- 5. Posts Table
CREATE TABLE IF NOT EXISTS public.posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    social_account_id UUID REFERENCES public.social_accounts(id) ON DELETE SET NULL,
    author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    title TEXT,
    content TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'publishing', 'published', 'failed')),
    scheduled_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,
    provider_post_id TEXT,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Post Media Table (Storage references)
CREATE TABLE IF NOT EXISTS public.post_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video', 'document')),
    mime_type TEXT,
    file_size BIGINT,
    width INT,
    height INT,
    duration INT,
    provider_asset_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Post Schedules Table (Scheduling retry queue metadata)
CREATE TABLE IF NOT EXISTS public.post_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    social_account_id UUID NOT NULL REFERENCES public.social_accounts(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMPTZ NOT NULL,
    timezone TEXT DEFAULT 'UTC',
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'published', 'failed')),
    attempt_count INT DEFAULT 0,
    last_attempt_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Publish Jobs (Worker execution log)
CREATE TABLE IF NOT EXISTS public.publish_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    social_account_id UUID NOT NULL REFERENCES public.social_accounts(id) ON DELETE CASCADE,
    job_type TEXT NOT NULL DEFAULT 'publish',
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
    attempts INT DEFAULT 0,
    locked_at TIMESTAMPTZ,
    payload JSONB DEFAULT '{}'::JSONB,
    result JSONB,
    error TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Post Analytics Table (Current engagement snapshot)
CREATE TABLE IF NOT EXISTS public.post_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    social_account_id UUID NOT NULL REFERENCES public.social_accounts(id) ON DELETE CASCADE,
    impressions INT DEFAULT 0,
    likes INT DEFAULT 0,
    comments INT DEFAULT 0,
    shares INT DEFAULT 0,
    clicks INT DEFAULT 0,
    engagement_rate NUMERIC(5,2) DEFAULT 0.00,
    captured_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(post_id)
);

-- 10. Analytics Snapshots Table (Daily workspace trends)
CREATE TABLE IF NOT EXISTS public.analytics_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_impressions INT DEFAULT 0,
    total_engagements INT DEFAULT 0,
    posts_published INT DEFAULT 0,
    metrics_json JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, date)
);

-- 11. AI Generations Table
CREATE TABLE IF NOT EXISTS public.ai_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    type TEXT NOT NULL CHECK (type IN ('generate', 'hook', 'tone', 'analyze', 'repurpose', 'expand')),
    input TEXT NOT NULL,
    output TEXT NOT NULL,
    model TEXT DEFAULT 'gemini-1.5-pro',
    tokens_used INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Content Ideas Table
CREATE TABLE IF NOT EXISTS public.content_ideas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    topic TEXT,
    angle TEXT,
    source TEXT,
    status TEXT NOT NULL DEFAULT 'idea' CHECK (status IN ('idea', 'drafted', 'archived')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Content Patterns Table (Content Intelligence)
CREATE TABLE IF NOT EXISTS public.content_patterns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    pattern_type TEXT NOT NULL CHECK (pattern_type IN ('format', 'hook_style', 'length', 'timing', 'topic')),
    pattern_name TEXT NOT NULL,
    score NUMERIC(5,2) DEFAULT 0.00,
    sample_count INT DEFAULT 1,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================================
-- Helper Functions & Triggers
-- ==========================================================

-- Check workspace membership helper for RLS
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.workspace_members
        WHERE workspace_id = ws_id
        AND user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Updated timestamp trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
DO $$
DECLARE
    t TEXT;
BEGIN
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename IN (
        'profiles', 'workspaces', 'social_accounts', 'posts', 'post_schedules', 'content_ideas'
    ) LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_set_updated_at ON public.%I', t);
        EXECUTE format('CREATE TRIGGER trg_set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t);
    END LOOP;
END;
$$;

-- Auto-provision Profile and Default Workspace on Auth Sign-up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    new_ws_id UUID;
    user_name TEXT;
BEGIN
    user_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1));
    
    -- Insert profile
    INSERT INTO public.profiles (id, email, name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        user_name,
        NEW.raw_user_meta_data->>'avatar_url'
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        name = COALESCE(EXCLUDED.name, profiles.name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url);

    -- Create default workspace
    INSERT INTO public.workspaces (name, owner_id, plan)
    VALUES (
        user_name || '''s Workspace',
        NEW.id,
        'free'
    )
    RETURNING id INTO new_ws_id;

    -- Add as workspace owner member
    INSERT INTO public.workspace_members (workspace_id, user_id, role)
    VALUES (new_ws_id, NEW.id, 'owner');

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Hook trigger to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================================
-- Enable Row Level Security (RLS) on all tables
-- ==========================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publish_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_patterns ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Policies
CREATE POLICY "Users can view all member profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid());

-- 2. Workspaces Policies
CREATE POLICY "Members can view workspaces" ON public.workspaces FOR SELECT TO authenticated USING (public.is_workspace_member(id));
CREATE POLICY "Owners can update workspace" ON public.workspaces FOR UPDATE TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "Users can insert workspaces" ON public.workspaces FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());

-- 3. Workspace Members Policies
CREATE POLICY "Members can view members of their workspace" ON public.workspace_members FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY "Admins/Owners can manage members" ON public.workspace_members FOR ALL TO authenticated USING (
    EXISTS (
        SELECT 1 FROM public.workspace_members
        WHERE workspace_id = workspace_members.workspace_id
        AND user_id = auth.uid()
        AND role IN ('owner', 'admin')
    )
);

-- 4. Social Accounts Policies
CREATE POLICY "Workspace members can view social accounts" ON public.social_accounts FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY "Workspace members can manage social accounts" ON public.social_accounts FOR ALL TO authenticated USING (public.is_workspace_member(workspace_id));

-- 5. Posts Policies
CREATE POLICY "Workspace members can view posts" ON public.posts FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY "Workspace members can create posts" ON public.posts FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id));
CREATE POLICY "Workspace members can update posts" ON public.posts FOR UPDATE TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY "Workspace members can delete posts" ON public.posts FOR DELETE TO authenticated USING (public.is_workspace_member(workspace_id));

-- 6. Post Media Policies
CREATE POLICY "Workspace members can view post media" ON public.post_media FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_media.post_id AND public.is_workspace_member(posts.workspace_id))
);
CREATE POLICY "Workspace members can manage post media" ON public.post_media FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_media.post_id AND public.is_workspace_member(posts.workspace_id))
);

-- 7. Post Schedules Policies
CREATE POLICY "Workspace members can view schedules" ON public.post_schedules FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_schedules.post_id AND public.is_workspace_member(posts.workspace_id))
);
CREATE POLICY "Workspace members can manage schedules" ON public.post_schedules FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_schedules.post_id AND public.is_workspace_member(posts.workspace_id))
);

-- 8. Publish Jobs Policies
CREATE POLICY "Workspace members can view publish jobs" ON public.publish_jobs FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.posts WHERE posts.id = publish_jobs.post_id AND public.is_workspace_member(posts.workspace_id))
);

-- 9. Post Analytics Policies
CREATE POLICY "Workspace members can view post analytics" ON public.post_analytics FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_analytics.post_id AND public.is_workspace_member(posts.workspace_id))
);

-- 10. Analytics Snapshots Policies
CREATE POLICY "Workspace members can view analytics snapshots" ON public.analytics_snapshots FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));

-- 11. AI Generations Policies
CREATE POLICY "Workspace members can view ai generations" ON public.ai_generations FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY "Workspace members can create ai generations" ON public.ai_generations FOR INSERT TO authenticated WITH CHECK (public.is_workspace_member(workspace_id));

-- 12. Content Ideas Policies
CREATE POLICY "Workspace members can manage content ideas" ON public.content_ideas FOR ALL TO authenticated USING (public.is_workspace_member(workspace_id));

-- 13. Content Patterns Policies
CREATE POLICY "Workspace members can view content patterns" ON public.content_patterns FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
