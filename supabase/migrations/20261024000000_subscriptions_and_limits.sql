-- ==========================================================
-- mylink: Subscriptions, Payments & Quota Limits Migration
-- High-Security Multi-Tenant Billing & Entitlements
-- ==========================================================

-- 1. Create Subscriptions Table
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'agency', 'enterprise')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'trialing', 'past_due', 'canceled', 'unpaid')),
    payment_provider TEXT DEFAULT 'test' CHECK (payment_provider IN ('lemonsqueezy', 'stripe', 'dodo', 'test')),
    customer_id TEXT,
    subscription_id TEXT,
    order_id TEXT,
    amount_cents INT DEFAULT 900,
    currency TEXT DEFAULT 'USD',
    billing_interval TEXT DEFAULT 'month' CHECK (billing_interval IN ('month', 'year', 'lifetime')),
    current_period_start TIMESTAMPTZ DEFAULT NOW(),
    current_period_end TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
    canceled_at TIMESTAMPTZ,
    ai_credits_limit INT DEFAULT 10,
    ai_credits_used INT DEFAULT 0,
    max_social_accounts INT DEFAULT 1,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id)
);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Policy: Workspace members can view their subscription
CREATE POLICY "Workspace members can view subscriptions"
    ON public.subscriptions
    FOR SELECT
    USING (public.is_workspace_member(workspace_id));

-- Policy: Service role can manage all subscriptions
CREATE POLICY "Service role full access on subscriptions"
    ON public.subscriptions
    FOR ALL
    USING (auth.jwt() ->> 'role' = 'service_role')
    WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

-- 2. Add quick index for fast lookup
CREATE INDEX IF NOT EXISTS idx_subscriptions_workspace ON public.subscriptions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_customer ON public.subscriptions(customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions(status);

-- 3. Trigger to keep updated_at fresh
CREATE OR REPLACE FUNCTION public.set_subscription_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_subscriptions_updated_at ON public.subscriptions;
CREATE TRIGGER trigger_subscriptions_updated_at
    BEFORE UPDATE ON public.subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION public.set_subscription_updated_at();
