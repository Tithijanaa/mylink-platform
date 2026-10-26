-- ==========================================================
-- mylink: Campaigns System Migration
-- ==========================================================

-- 1. Create Campaigns Table
CREATE TABLE IF NOT EXISTS public.campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    social_account_id UUID REFERENCES public.social_accounts(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    brief TEXT NOT NULL,
    website_url TEXT,
    target_audience TEXT,
    tone TEXT,
    posting_mode TEXT NOT NULL DEFAULT 'weekdays' CHECK (posting_mode IN ('weekdays', 'everyday', 'custom')),
    custom_days INT[] DEFAULT ARRAY[1,2,3,4,5],
    posting_time TEXT NOT NULL DEFAULT '09:00',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'active', 'completed', 'paused')),
    total_posts INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Add Campaign Fields to Posts Table
ALTER TABLE public.posts
    ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS campaign_day_number INT,
    ADD COLUMN IF NOT EXISTS campaign_pillar TEXT,
    ADD COLUMN IF NOT EXISTS campaign_archetype TEXT,
    ADD COLUMN IF NOT EXISTS campaign_hook TEXT,
    ADD COLUMN IF NOT EXISTS campaign_why_it_works TEXT,
    ADD COLUMN IF NOT EXISTS campaign_image_prompt TEXT;

-- 3. Indices for Optimal Query Performance
CREATE INDEX IF NOT EXISTS idx_campaigns_workspace ON public.campaigns(workspace_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);
CREATE INDEX IF NOT EXISTS idx_posts_campaign_id ON public.posts(campaign_id);
CREATE INDEX IF NOT EXISTS idx_posts_campaign_day ON public.posts(campaign_id, campaign_day_number);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for Campaigns
CREATE POLICY "Workspace members can view campaigns"
    ON public.campaigns FOR SELECT
    TO authenticated
    USING (
        workspace_id IN (
            SELECT workspace_id FROM public.workspace_members 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Workspace members can create campaigns"
    ON public.campaigns FOR INSERT
    TO authenticated
    WITH CHECK (
        workspace_id IN (
            SELECT workspace_id FROM public.workspace_members 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Workspace members can update campaigns"
    ON public.campaigns FOR UPDATE
    TO authenticated
    USING (
        workspace_id IN (
            SELECT workspace_id FROM public.workspace_members 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Workspace members can delete campaigns"
    ON public.campaigns FOR DELETE
    TO authenticated
    USING (
        workspace_id IN (
            SELECT workspace_id FROM public.workspace_members 
            WHERE user_id = auth.uid()
        )
    );
