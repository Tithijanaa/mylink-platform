-- ==========================================================
-- mylink: Complete Razorpay Subscriptions & Payments Schema
-- High-Security Multi-Tenant Billing with Duplicate-Event Protection
-- ==========================================================

-- 1. Update Subscriptions Table to support Razorpay
DO $$
BEGIN
    -- Drop existing check constraint on payment_provider if it exists
    IF EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'subscriptions_payment_provider_check'
    ) THEN
        ALTER TABLE public.subscriptions DROP CONSTRAINT subscriptions_payment_provider_check;
    END IF;

    -- Add updated check constraint including 'razorpay'
    ALTER TABLE public.subscriptions
        ADD CONSTRAINT subscriptions_payment_provider_check
        CHECK (payment_provider IN ('razorpay', 'lemonsqueezy', 'stripe', 'dodo', 'test'));
END $$;

-- Add Razorpay specific tracking columns to subscriptions if not present
ALTER TABLE public.subscriptions
    ADD COLUMN IF NOT EXISTS razorpay_subscription_id TEXT,
    ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT,
    ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT,
    ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT 'card_subscription';

-- 2. Create Payment History Table
CREATE TABLE IF NOT EXISTS public.payment_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    payment_id TEXT UNIQUE NOT NULL,
    order_id TEXT,
    subscription_id TEXT,
    amount_paise INT NOT NULL, -- e.g. 29900 for ₹299.00
    currency TEXT NOT NULL DEFAULT 'INR',
    status TEXT NOT NULL CHECK (status IN ('captured', 'failed', 'refunded', 'authorized', 'pending')),
    method TEXT, -- 'upi', 'card', 'netbanking', 'wallet'
    payment_type TEXT DEFAULT 'one_time' CHECK (payment_type IN ('subscription', 'one_time')),
    description TEXT,
    error_code TEXT,
    error_description TEXT,
    metadata JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on payment_history
ALTER TABLE public.payment_history ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if re-running
DROP POLICY IF EXISTS "Workspace members can view payment history" ON public.payment_history;
DROP POLICY IF EXISTS "Service role full access on payment history" ON public.payment_history;

-- Policy: Workspace members can view their workspace payment history
CREATE POLICY "Workspace members can view payment history"
    ON public.payment_history
    FOR SELECT
    USING (public.is_workspace_member(workspace_id));

-- Policy: Service role can manage all payments (for webhooks & server actions)
CREATE POLICY "Service role full access on payment history"
    ON public.payment_history
    FOR ALL
    USING (auth.jwt() ->> 'role' = 'service_role')
    WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

-- Fast lookup indexes
CREATE INDEX IF NOT EXISTS idx_payment_history_workspace ON public.payment_history(workspace_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_payment_id ON public.payment_history(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_subscription ON public.payment_history(subscription_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_order ON public.payment_history(order_id);

-- 3. Webhook Events Table (Duplicate-Event & Idempotency Protection)
CREATE TABLE IF NOT EXISTS public.webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id TEXT UNIQUE NOT NULL, -- Razorpay event ID (x-razorpay-event-id or payload.event_id)
    event_type TEXT NOT NULL,
    provider TEXT NOT NULL DEFAULT 'razorpay',
    status TEXT NOT NULL DEFAULT 'processed' CHECK (status IN ('processed', 'failed', 'ignored')),
    payload JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on webhook_events
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access on webhook events" ON public.webhook_events;

CREATE POLICY "Service role full access on webhook events"
    ON public.webhook_events
    FOR ALL
    USING (auth.jwt() ->> 'role' = 'service_role')
    WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

CREATE INDEX IF NOT EXISTS idx_webhook_events_event_id ON public.webhook_events(event_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_created ON public.webhook_events(created_at DESC);
