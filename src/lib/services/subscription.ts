import { createClient, createAdminClient } from "@/lib/supabase/server";

export interface WorkspaceEntitlements {
  workspaceId: string;
  plan: "free" | "pro";
  status: "active" | "canceled" | "past_due" | "unpaid";
  maxAccounts: number;
  currentAccounts: number;
  canConnectAccount: boolean;
  aiCreditsLimit: number;
  aiCreditsUsed: number;
  creditsRemaining: number;
  canGenerateAI: boolean;
  canUseCampaigns: boolean;
  currentPeriodEnd: string | null;
  paymentProvider?: string | null;
  paymentMethod?: string | null;
  subscriptionId?: string | null;
  orderId?: string | null;
  isExpired?: boolean;
}

/**
 * High-Security Entitlement Resolver
 * Determines exactly what quota, API permissions, and features a workspace is entitled to.
 * Enforces automatic plan degradation when paid billing periods expire.
 */
export async function getWorkspaceEntitlements(workspaceId: string): Promise<WorkspaceEntitlements> {
  const admin = createAdminClient();

  // 1. Fetch workspace record
  const { data: ws } = await admin
    .from("workspaces")
    .select("id, plan")
    .eq("id", workspaceId)
    .maybeSingle();

  // 2. Fetch subscription record if exists
  const { data: sub } = await admin
    .from("subscriptions")
    .select("*")
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  // Expiration check: Has current_period_end elapsed?
  const now = new Date();
  const periodEnd = sub?.current_period_end ? new Date(sub.current_period_end) : null;
  const isPeriodExpired = Boolean(periodEnd && periodEnd < now);

  let isPro = false;
  let effectiveStatus: "active" | "canceled" | "past_due" | "unpaid" = "active";

  if (sub?.plan === "pro") {
    if (sub.status === "active") {
      if (!isPeriodExpired) {
        isPro = true;
        effectiveStatus = "active";
      } else {
        // Period expired without successful renewal
        isPro = false;
        effectiveStatus = "past_due";
      }
    } else if (sub.status === "canceled") {
      // If canceled but paid time is still remaining, user retains Pro until period end
      if (!isPeriodExpired) {
        isPro = true;
        effectiveStatus = "canceled";
      } else {
        isPro = false;
        effectiveStatus = "canceled";
      }
    } else {
      effectiveStatus = (sub.status as any) || "unpaid";
      isPro = false;
    }
  } else if (ws?.plan === "pro") {
    isPro = true;
  }

  const plan: "free" | "pro" = isPro ? "pro" : "free";

  // 3. Count connected accounts
  const { count: accountsCount } = await admin
    .from("social_accounts")
    .select("*", { count: "exact", head: true })
    .eq("workspace_id", workspaceId);

  const currentAccounts = accountsCount || 0;
  const maxAccounts = isPro ? 2 : 1;
  const canConnectAccount = currentAccounts < maxAccounts;

  // 4. Calculate AI Generation Usage (reads exact ledger from ai_generations table)
  const { count: generationsCount } = await admin
    .from("ai_generations")
    .select("*", { count: "exact", head: true })
    .eq("workspace_id", workspaceId);

  const aiCreditsUsed = (generationsCount || 0) + (sub?.ai_credits_used || 0);
  const aiCreditsLimit = isPro ? 500 : 10;
  const creditsRemaining = Math.max(0, aiCreditsLimit - aiCreditsUsed);
  const canGenerateAI = isPro || creditsRemaining > 0;

  // 5. Campaigns Engine (Pro Only)
  const canUseCampaigns = isPro;

  return {
    workspaceId,
    plan,
    status: effectiveStatus,
    maxAccounts,
    currentAccounts,
    canConnectAccount,
    aiCreditsLimit,
    aiCreditsUsed,
    creditsRemaining,
    canGenerateAI,
    canUseCampaigns,
    currentPeriodEnd: sub?.current_period_end || null,
    paymentProvider: sub?.payment_provider || null,
    paymentMethod: sub?.payment_method || null,
    subscriptionId: sub?.razorpay_subscription_id || sub?.subscription_id || null,
    orderId: sub?.razorpay_order_id || sub?.order_id || null,
    isExpired: isPeriodExpired,
  };
}

/**
 * Resolve workspace ID for current user if not provided in request
 */
export async function resolveUserWorkspaceId(userId: string, preferredId?: string | null): Promise<string | null> {
  const admin = createAdminClient();

  if (preferredId) {
    const { data: member } = await admin
      .from("workspace_members")
      .select("workspace_id")
      .eq("workspace_id", preferredId)
      .eq("user_id", userId)
      .maybeSingle();

    if (member) return member.workspace_id;
  }

  // Fallback 1: user's primary workspace membership
  const { data: member } = await admin
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (member) return member.workspace_id;

  // Fallback 2: owned workspace
  const { data: owned } = await admin
    .from("workspaces")
    .select("id")
    .eq("owner_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return owned?.id || null;
}

/**
 * Record a payment event into the immutable payment_history ledger.
 * Accessible securely via Service Role.
 */
export async function recordPaymentTransaction(params: {
  workspaceId: string;
  userId?: string | null;
  paymentId: string;
  orderId?: string | null;
  subscriptionId?: string | null;
  amountPaise: number;
  currency?: string;
  status: "captured" | "failed" | "refunded" | "authorized" | "pending";
  method?: string | null;
  paymentType?: "subscription" | "one_time";
  description?: string | null;
  errorCode?: string | null;
  errorDescription?: string | null;
  metadata?: Record<string, any>;
}) {
  try {
    const admin = createAdminClient();

    const { error } = await admin.from("payment_history").upsert(
      {
        workspace_id: params.workspaceId,
        user_id: params.userId || null,
        payment_id: params.paymentId,
        order_id: params.orderId || null,
        subscription_id: params.subscriptionId || null,
        amount_paise: params.amountPaise,
        currency: params.currency || "INR",
        status: params.status,
        method: params.method || null,
        payment_type: params.paymentType || "one_time",
        description: params.description || null,
        error_code: params.errorCode || null,
        error_description: params.errorDescription || null,
        metadata: params.metadata || {},
      },
      { onConflict: "payment_id" }
    );

    if (error) {
      console.warn("Could not upsert payment_history (migration may be pending):", error.message);
    }
  } catch (err: any) {
    console.warn("Could not record payment_history transaction:", err.message);
  }
}

/**
 * Check if a webhook event ID has already been recorded (Duplicate Event Protection)
 */
export async function isWebhookEventProcessed(eventId: string): Promise<boolean> {
  if (!eventId) return false;
  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("webhook_events")
      .select("id")
      .eq("event_id", eventId)
      .maybeSingle();

    if (error) {
      console.warn("webhook_events query check:", error.message);
      return false;
    }
    return Boolean(data);
  } catch (err: any) {
    console.warn("Could not check webhook idempotency (migration may be pending):", err.message);
    return false;
  }
}

/**
 * Record processed webhook event for idempotency
 */
export async function recordWebhookEvent(params: {
  eventId: string;
  eventType: string;
  provider?: string;
  status?: "processed" | "failed" | "ignored";
  payload?: any;
}) {
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("webhook_events").upsert(
      {
        event_id: params.eventId,
        event_type: params.eventType,
        provider: params.provider || "razorpay",
        status: params.status || "processed",
        payload: params.payload || {},
      },
      { onConflict: "event_id" }
    );
    if (error) {
      console.warn("webhook_events upsert:", error.message);
    }
  } catch (err: any) {
    console.warn("Could not record webhook event (migration may be pending):", err.message);
  }
}

/**
 * Activate Pro Subscription and ledger transaction
 * Supports Razorpay (₹299/month, recurring Card Subscriptions & One-time UPI)
 */
export async function activateProSubscription(params: {
  workspaceId: string;
  userId: string;
  provider?: "razorpay" | "lemonsqueezy" | "stripe" | "dodo" | "test";
  paymentType?: "card_subscription" | "upi_one_time";
  paymentId?: string;
  orderId?: string;
  subscriptionId?: string;
  amountPaise?: number; // 29900 = ₹299
  amountCents?: number; // backwards compatibility
  currency?: string;
  paymentMethod?: string;
  metadata?: Record<string, any>;
}) {
  const admin = createAdminClient();
  const {
    workspaceId,
    userId,
    provider = "razorpay",
    paymentType = "card_subscription",
    paymentId = `pay_${Date.now()}`,
    orderId,
    subscriptionId,
    currency = provider === "razorpay" ? "INR" : "USD",
    paymentMethod = paymentType === "card_subscription" ? "card" : "upi",
    metadata = {},
  } = params;

  const finalAmount = params.amountPaise ?? (params.amountCents ? params.amountCents * 100 : 29900);

  // 1. Update workspace table to Pro
  await admin
    .from("workspaces")
    .update({ plan: "pro", updated_at: new Date().toISOString() })
    .eq("id", workspaceId);

  // 2. Set 30-day billing period
  const now = new Date();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);

  // 3. Upsert subscriptions table
  const { error: subErr } = await admin
    .from("subscriptions")
    .upsert(
      {
        workspace_id: workspaceId,
        user_id: userId,
        plan: "pro",
        status: "active",
        payment_provider: provider,
        subscription_id: subscriptionId || (paymentType === "card_subscription" ? paymentId : null),
        order_id: orderId || null,
        razorpay_subscription_id: subscriptionId || null,
        razorpay_order_id: orderId || null,
        razorpay_payment_id: paymentId,
        payment_method: paymentType,
        amount_cents: finalAmount,
        currency,
        billing_interval: "month",
        current_period_start: now.toISOString(),
        current_period_end: expiresAt.toISOString(),
        canceled_at: null,
        ai_credits_limit: 500,
        max_social_accounts: 2,
        metadata: {
          ...metadata,
          activated_at: now.toISOString(),
          payment_method: paymentMethod,
        },
        updated_at: now.toISOString(),
      },
      { onConflict: "workspace_id" }
    );

  if (subErr) {
    console.error("Error upserting subscriptions record:", subErr.message);
  }

  // 4. Record transaction in payment_history
  await recordPaymentTransaction({
    workspaceId,
    userId,
    paymentId,
    orderId: orderId || null,
    subscriptionId: subscriptionId || null,
    amountPaise: finalAmount,
    currency,
    status: "captured",
    method: paymentMethod,
    paymentType: paymentType === "card_subscription" ? "subscription" : "one_time",
    description: `MyLink AI Pro Plan (₹299/mo) - ${paymentType === "card_subscription" ? "Card Recurring" : "UPI 1-Month"}`,
    metadata: {
      ...metadata,
      provider,
    },
  });

  return {
    success: true,
    workspaceId,
    plan: "pro" as const,
    currentPeriodEnd: expiresAt.toISOString(),
  };
}

/**
 * Renew an existing subscription for another 30-day billing cycle (e.g. from Razorpay subscription.charged webhook)
 */
export async function renewSubscriptionPeriod(params: {
  workspaceId: string;
  paymentId: string;
  orderId?: string | null;
  subscriptionId?: string | null;
  amountPaise: number;
  currency?: string;
  method?: string | null;
}) {
  const admin = createAdminClient();

  // Fetch current subscription
  const { data: sub } = await admin
    .from("subscriptions")
    .select("*")
    .eq("workspace_id", params.workspaceId)
    .maybeSingle();

  // Calculate new period: extend 30 days from previous period_end or now
  const baseDate = sub?.current_period_end && new Date(sub.current_period_end) > new Date()
    ? new Date(sub.current_period_end)
    : new Date();

  const newPeriodEnd = new Date(baseDate);
  newPeriodEnd.setDate(newPeriodEnd.getDate() + 30);

  // Update subscription
  await admin
    .from("subscriptions")
    .update({
      status: "active",
      current_period_end: newPeriodEnd.toISOString(),
      razorpay_payment_id: params.paymentId,
      updated_at: new Date().toISOString(),
    })
    .eq("workspace_id", params.workspaceId);

  // Update workspace
  await admin
    .from("workspaces")
    .update({ plan: "pro", updated_at: new Date().toISOString() })
    .eq("id", params.workspaceId);

  // Record payment in payment_history
  await recordPaymentTransaction({
    workspaceId: params.workspaceId,
    paymentId: params.paymentId,
    orderId: params.orderId,
    subscriptionId: params.subscriptionId,
    amountPaise: params.amountPaise,
    currency: params.currency || "INR",
    status: "captured",
    method: params.method || "card",
    paymentType: "subscription",
    description: "MyLink AI Pro - Subscription Monthly Auto-Renewal",
  });

  return { success: true, newPeriodEnd: newPeriodEnd.toISOString() };
}

/**
 * Cancel a subscription in database.
 * Sets status to canceled, marks canceled_at, but preserves access until current_period_end.
 */
export async function cancelSubscriptionInDb(workspaceId: string) {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("subscriptions")
    .update({
      status: "canceled",
      canceled_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("workspace_id", workspaceId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return { success: true, subscription: data };
}

/**
 * Fetch past payment history for a workspace
 */
export async function getWorkspacePaymentHistory(workspaceId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payment_history")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("Could not fetch payment_history:", error.message);
    return [];
  }

  return data || [];
}
