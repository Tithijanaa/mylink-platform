-- ==========================================================
-- mylink: Razorpay Compliance Reviewer Access System
-- Dedicated Reviewer Management, Demo Isolation & RLS Security
-- ==========================================================

-- 1. Create reviewer_accounts table
CREATE TABLE IF NOT EXISTS public.reviewer_accounts (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    reviewer_name TEXT NOT NULL DEFAULT 'Razorpay Compliance Reviewer',
    is_active BOOLEAN NOT NULL DEFAULT true,
    demo_workspace_id UUID REFERENCES public.workspaces(id) ON DELETE SET NULL,
    notes TEXT DEFAULT 'Official credentials for Razorpay merchant verification',
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.reviewer_accounts ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running
DROP POLICY IF EXISTS "Reviewer can read own account" ON public.reviewer_accounts;
DROP POLICY IF EXISTS "Service role full access on reviewer accounts" ON public.reviewer_accounts;

-- Reviewer can read own status to check if active
CREATE POLICY "Reviewer can read own account"
    ON public.reviewer_accounts
    FOR SELECT TO authenticated
    USING (id = auth.uid());

-- Service role has full access for admin operations
CREATE POLICY "Service role full access on reviewer accounts"
    ON public.reviewer_accounts
    FOR ALL
    USING (auth.jwt() ->> 'role' = 'service_role')
    WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

-- Fast lookup indexes
CREATE INDEX IF NOT EXISTS idx_reviewer_accounts_email ON public.reviewer_accounts(email);
CREATE INDEX IF NOT EXISTS idx_reviewer_accounts_is_active ON public.reviewer_accounts(is_active);

-- 2. Helper function: is_reviewer (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.is_reviewer(check_user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.reviewer_accounts
        WHERE id = check_user_id AND is_active = true
    );
END;
$$;

-- 3. Automatic updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_reviewer_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_reviewer_accounts_updated_at ON public.reviewer_accounts;
CREATE TRIGGER tr_reviewer_accounts_updated_at
    BEFORE UPDATE ON public.reviewer_accounts
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_reviewer_updated_at();
