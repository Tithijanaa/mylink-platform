-- ==========================================================
-- FIX v2: Eliminate ALL circular dependencies in RLS policies
-- 
-- Root cause: policies on workspace_members reference workspaces,
-- and policies on workspaces reference workspace_members → cycle.
--
-- Solution: workspace_members SELECT uses ONLY simple checks.
-- All other tables use is_workspace_member() which is SECURITY DEFINER
-- (runs as postgres superuser, bypasses RLS → breaks the cycle).
-- ==========================================================

-- =====================
-- STEP 1: DROP ALL problematic policies (old + my v1 fix)
-- =====================

-- workspace_members: drop everything
DROP POLICY IF EXISTS "Admins/Owners can manage members" ON public.workspace_members;
DROP POLICY IF EXISTS "Members can view members of their workspace" ON public.workspace_members;
DROP POLICY IF EXISTS "Users can view own memberships" ON public.workspace_members;
DROP POLICY IF EXISTS "Owners can view workspace members" ON public.workspace_members;
DROP POLICY IF EXISTS "Owners can update workspace members" ON public.workspace_members;
DROP POLICY IF EXISTS "Owners can delete workspace members" ON public.workspace_members;

-- social_accounts: drop all
DROP POLICY IF EXISTS "Workspace members can view social accounts" ON public.social_accounts;
DROP POLICY IF EXISTS "Workspace members can manage social accounts" ON public.social_accounts;
DROP POLICY IF EXISTS "Members can view social accounts" ON public.social_accounts;
DROP POLICY IF EXISTS "Members can insert social accounts" ON public.social_accounts;
DROP POLICY IF EXISTS "Members can update social accounts" ON public.social_accounts;
DROP POLICY IF EXISTS "Members can delete social accounts" ON public.social_accounts;

-- workspaces: drop SELECT
DROP POLICY IF EXISTS "Members can view workspaces" ON public.workspaces;

-- =====================
-- STEP 2: RECREATE workspace_members policies (NO cross-table references!)
-- =====================

-- SELECT: simple user_id check — no sub-queries, no recursion possible
CREATE POLICY "wm_select_own"
    ON public.workspace_members
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

-- UPDATE: workspace owner check via workspaces table (safe because workspaces
-- policies use is_workspace_member() which is SECURITY DEFINER → no cycle)
CREATE POLICY "wm_update_by_owner"
    ON public.workspace_members
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.workspaces
            WHERE workspaces.id = workspace_members.workspace_id
            AND workspaces.owner_id = auth.uid()
        )
    );

-- DELETE: same owner check
CREATE POLICY "wm_delete_by_owner"
    ON public.workspace_members
    FOR DELETE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.workspaces
            WHERE workspaces.id = workspace_members.workspace_id
            AND workspaces.owner_id = auth.uid()
        )
    );

-- INSERT: already exists from migration 20261022000002
-- "Workspace owners can insert initial membership" ✓

-- =====================
-- STEP 3: RECREATE workspaces SELECT policy
-- Uses is_workspace_member() which is SECURITY DEFINER → bypasses RLS → safe
-- =====================

CREATE POLICY "ws_select_member_or_owner"
    ON public.workspaces
    FOR SELECT TO authenticated
    USING (
        owner_id = auth.uid()
        OR public.is_workspace_member(id)
    );

-- =====================
-- STEP 4: RECREATE social_accounts policies
-- Uses is_workspace_member() (SECURITY DEFINER) + direct owner fallback
-- =====================

CREATE POLICY "sa_select"
    ON public.social_accounts
    FOR SELECT TO authenticated
    USING (
        public.is_workspace_member(workspace_id)
        OR EXISTS (
            SELECT 1 FROM public.workspaces
            WHERE workspaces.id = social_accounts.workspace_id
            AND workspaces.owner_id = auth.uid()
        )
    );

CREATE POLICY "sa_insert"
    ON public.social_accounts
    FOR INSERT TO authenticated
    WITH CHECK (
        public.is_workspace_member(workspace_id)
        OR EXISTS (
            SELECT 1 FROM public.workspaces
            WHERE workspaces.id = social_accounts.workspace_id
            AND workspaces.owner_id = auth.uid()
        )
    );

CREATE POLICY "sa_update"
    ON public.social_accounts
    FOR UPDATE TO authenticated
    USING (
        public.is_workspace_member(workspace_id)
        OR EXISTS (
            SELECT 1 FROM public.workspaces
            WHERE workspaces.id = social_accounts.workspace_id
            AND workspaces.owner_id = auth.uid()
        )
    );

CREATE POLICY "sa_delete"
    ON public.social_accounts
    FOR DELETE TO authenticated
    USING (
        public.is_workspace_member(workspace_id)
        OR EXISTS (
            SELECT 1 FROM public.workspaces
            WHERE workspaces.id = social_accounts.workspace_id
            AND workspaces.owner_id = auth.uid()
        )
    );
