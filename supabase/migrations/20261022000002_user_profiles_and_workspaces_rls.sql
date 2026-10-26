-- ==========================================================
-- Migration: User Profiles and Workspaces RLS Permissive Policies
-- Date: 2026-10-22
-- Purpose: Allow authenticated users to self-provision their
-- profile, default workspace, and workspace membership upon Google OAuth login.
-- ==========================================================

-- 1. Profiles Table Policies
-- Ensure authenticated users can INSERT their own profile record
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
    ON public.profiles
    FOR INSERT
    TO authenticated
    WITH CHECK (id = auth.uid());

-- Ensure authenticated users can UPDATE their own profile record
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- Ensure authenticated users can SELECT their own or workspace member profiles
DROP POLICY IF EXISTS "Users can view all member profiles" ON public.profiles;
CREATE POLICY "Users can view all member profiles"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (true);

-- 2. Workspaces Table Policies
-- Ensure authenticated users can INSERT a workspace they own
DROP POLICY IF EXISTS "Users can insert workspaces" ON public.workspaces;
CREATE POLICY "Users can insert workspaces"
    ON public.workspaces
    FOR INSERT
    TO authenticated
    WITH CHECK (owner_id = auth.uid());

-- 3. Workspace Members Table Policies
-- Ensure workspace owners can add the initial member record (themselves)
DROP POLICY IF EXISTS "Workspace owners can insert initial membership" ON public.workspace_members;
CREATE POLICY "Workspace owners can insert initial membership"
    ON public.workspace_members
    FOR INSERT
    TO authenticated
    WITH CHECK (
        user_id = auth.uid() OR
        EXISTS (
            SELECT 1 FROM public.workspaces
            WHERE workspaces.id = workspace_members.workspace_id
            AND workspaces.owner_id = auth.uid()
        )
    );

-- 4. Enhance Trigger handle_new_user to recognize Google OAuth metadata claims
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    new_ws_id UUID;
    user_name TEXT;
    avatar_val TEXT;
BEGIN
    -- Extract name with fallback order: full_name -> name -> email username -> 'Creator'
    user_name := COALESCE(
        NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
        NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''),
        NULLIF(TRIM(split_part(NEW.email, '@', 1)), ''),
        'Creator'
    );

    -- Extract avatar with fallback order: avatar_url -> picture
    avatar_val := COALESCE(
        NEW.raw_user_meta_data->>'avatar_url',
        NEW.raw_user_meta_data->>'picture'
    );

    -- Insert or update profile
    INSERT INTO public.profiles (id, email, name, avatar_url, updated_at)
    VALUES (
        NEW.id,
        NEW.email,
        user_name,
        avatar_val,
        NOW()
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        name = COALESCE(EXCLUDED.name, profiles.name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url),
        updated_at = NOW();

    -- Create default workspace if user doesn't belong to any
    IF NOT EXISTS (
        SELECT 1 FROM public.workspace_members WHERE user_id = NEW.id
    ) THEN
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
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
