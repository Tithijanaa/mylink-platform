-- Migration: 20261022000001_post_analytics_rls_write_policies.sql
-- Purpose: Correct Row Level Security (RLS) policies on public.post_analytics table.
--
-- Verification Details:
-- 1. Schema:
--    - post_analytics table: id (UUID PK), post_id (UUID FK -> public.posts(id) ON DELETE CASCADE),
--      social_account_id (UUID FK -> public.social_accounts(id)), metrics columns (impressions, likes, etc.)
-- 2. Authorization Model:
--    - Multi-tenant workspace architecture where public.is_workspace_member(workspace_id) validates
--      if auth.uid() is an active member of that workspace.
-- 3. Intended Write Paths:
--    - /api/publish & publisher.ts: initialize post_analytics upon successful publication
--    - /api/sync/posts: initialize post_analytics during historical post imports
--    - /api/analytics/sync: update post_analytics with live metrics from LinkedIn
--
-- Prior Defect:
--    Only "Workspace members can view post analytics" (FOR SELECT) was created in initial migration.
--    INSERT and UPDATE operations performed by authenticated user sessions failed under RLS.

ALTER TABLE public.post_analytics ENABLE ROW LEVEL SECURITY;

-- Allow authenticated workspace members to insert analytics rows for posts in their workspace
CREATE POLICY "Workspace members can insert post analytics"
ON public.post_analytics
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.posts
        WHERE posts.id = post_analytics.post_id
        AND public.is_workspace_member(posts.workspace_id)
    )
);

-- Allow authenticated workspace members to update analytics metrics for posts in their workspace
CREATE POLICY "Workspace members can update post analytics"
ON public.post_analytics
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.posts
        WHERE posts.id = post_analytics.post_id
        AND public.is_workspace_member(posts.workspace_id)
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.posts
        WHERE posts.id = post_analytics.post_id
        AND public.is_workspace_member(posts.workspace_id)
    )
);

-- Allow authenticated workspace members to delete analytics rows for posts in their workspace
CREATE POLICY "Workspace members can delete post analytics"
ON public.post_analytics
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.posts
        WHERE posts.id = post_analytics.post_id
        AND public.is_workspace_member(posts.workspace_id)
    )
);
