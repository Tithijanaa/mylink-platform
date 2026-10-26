import crypto from "crypto";

/**
 * Razorpay Payment Gateway Service
 * Handles Card Subscriptions (₹299/month recurring auto-renewal)
 * and One-Time UPI Payments (₹299 for 30 days manual renewal)
 */

export interface RazorpayConfig {
  keyId: string | null;
  keySecret: string | null;
  planId: string;
  webhookSecret: string | null;
  isConfigured: boolean;
}

export function getRazorpayConfig(): RazorpayConfig {
  const keyId =
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    null;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || null;
  const planId = process.env.RAZORPAY_PLAN_ID || "plan_Trov7gmurYiAoY";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || null;

  return {
    keyId,
    keySecret,
    planId,
    webhookSecret,
    isConfigured: Boolean(keyId && keySecret),
  };
}

function getAuthHeader(config: RazorpayConfig): string {
  if (!config.keyId || !config.keySecret) {
    throw new Error("Razorpay credentials (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are missing");
  }
  return `Basic ${Buffer.from(`${config.keyId}:${config.keySecret}`).toString("base64")}`;
}

/**
 * 1. Create a Razorpay Recurring Subscription (Card Autopay / Emandate)
 * Plan: ₹299/month (plan_Trov7gmurYiAoY)
 */
export async function createRazorpaySubscription(params: {
  workspaceId: string;
  userId: string;
  customerEmail?: string;
  customerName?: string;
  totalCount?: number;
}) {
  const config = getRazorpayConfig();
  if (!config.isConfigured) {
    throw new Error("RAZORPAY_NOT_CONFIGURED: Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local");
  }

  const payload = {
    plan_id: config.planId,
    total_count: params.totalCount || 12, // 12 billing cycles (1 year)
    quantity: 1,
    customer_notify: 1,
    notes: {
      workspace_id: params.workspaceId,
      user_id: params.userId,
      customer_email: params.customerEmail || "",
      customer_name: params.customerName || "",
      billing_type: "card_subscription",
    },
  };

  const res = await fetch("https://api.razorpay.com/v1/subscriptions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getAuthHeader(config),
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error("Razorpay subscription creation failed:", data);
    const errDetail = data.error?.description || data.error?.message || "Failed to create Razorpay subscription";
    throw new Error(`Razorpay Subscription Error: ${errDetail}`);
  }

  return {
    subscriptionId: data.id as string,
    status: data.status as string,
    planId: data.plan_id as string,
    shortUrl: data.short_url as string | undefined,
  };
}

/**
 * 2. Create a Razorpay Order for Normal One-Time UPI Payment (₹299, 30 days access)
 */
export async function createRazorpayOrder(params: {
  workspaceId: string;
  userId: string;
  amountPaise?: number; // 29900 = ₹299
  customerEmail?: string;
  customerName?: string;
}) {
  const config = getRazorpayConfig();
  if (!config.isConfigured) {
    throw new Error("RAZORPAY_NOT_CONFIGURED: Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local");
  }

  const amount = params.amountPaise || 29900;
  const receiptId = `rcpt_${params.workspaceId.slice(0, 8)}_${Date.now().toString().slice(-6)}`;

  const payload = {
    amount,
    currency: "INR",
    receipt: receiptId,
    notes: {
      workspace_id: params.workspaceId,
      user_id: params.userId,
      customer_email: params.customerEmail || "",
      customer_name: params.customerName || "",
      billing_type: "one_time_upi",
      plan: "pro",
    },
  };

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getAuthHeader(config),
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error("Razorpay order creation failed:", data);
    const errDetail = data.error?.description || data.error?.message || "Failed to create Razorpay order";
    throw new Error(`Razorpay Order Error: ${errDetail}`);
  }

  return {
    orderId: data.id as string,
    amount: data.amount as number,
    currency: data.currency as string,
    status: data.status as string,
    receipt: data.receipt as string,
  };
}

/**
 * 3. Cryptographically verify signature for Card Subscriptions:
 * Formula: HMAC_SHA256(razorpay_payment_id + "|" + razorpay_subscription_id, secret)
 */
export function verifySubscriptionSignature(params: {
  paymentId: string;
  subscriptionId: string;
  signature: string;
}): boolean {
  const config = getRazorpayConfig();
  if (!config.keySecret) return false;

  try {
    const text = `${params.paymentId}|${params.subscriptionId}`;
    const hmac = crypto.createHmac("sha256", config.keySecret);
    const expectedSignature = hmac.update(text).digest("hex");

    const sigBuffer = Buffer.from(params.signature, "utf8");
    const expBuffer = Buffer.from(expectedSignature, "utf8");

    if (sigBuffer.length !== expBuffer.length) return false;
    return crypto.timingSafeEqual(sigBuffer, expBuffer);
  } catch (err) {
    console.error("Error verifying subscription signature:", err);
    return false;
  }
}

/**
 * 4. Cryptographically verify signature for Normal Orders (UPI One-Time):
 * Formula: HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, secret)
 */
export function verifyOrderSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const config = getRazorpayConfig();
  if (!config.keySecret) return false;

  try {
    const text = `${params.orderId}|${params.paymentId}`;
    const hmac = crypto.createHmac("sha256", config.keySecret);
    const expectedSignature = hmac.update(text).digest("hex");

    const sigBuffer = Buffer.from(params.signature, "utf8");
    const expBuffer = Buffer.from(expectedSignature, "utf8");

    if (sigBuffer.length !== expBuffer.length) return false;
    return crypto.timingSafeEqual(sigBuffer, expBuffer);
  } catch (err) {
    console.error("Error verifying order signature:", err);
    return false;
  }
}

/**
 * 5. Verify Webhook Signature:
 * Formula: HMAC_SHA256(rawBody, webhookSecret)
 */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const config = getRazorpayConfig();
  const secret = config.webhookSecret;
  if (!secret) return false;

  try {
    const hmac = crypto.createHmac("sha256", secret);
    const expectedSignature = hmac.update(rawBody).digest("hex");

    const sigBuffer = Buffer.from(signature, "utf8");
    const expBuffer = Buffer.from(expectedSignature, "utf8");

    if (sigBuffer.length !== expBuffer.length) return false;
    return crypto.timingSafeEqual(sigBuffer, expBuffer);
  } catch (err) {
    console.error("Error verifying webhook signature:", err);
    return false;
  }
}

/**
 * 6. Fetch verified payment details directly from Razorpay API
 */
export async function fetchRazorpayPayment(paymentId: string) {
  const config = getRazorpayConfig();
  if (!config.isConfigured) {
    throw new Error("Razorpay is not configured");
  }

  const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
    method: "GET",
    headers: {
      Authorization: getAuthHeader(config),
    },
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.description || "Failed to fetch payment details from Razorpay");
  }

  return data;
}

/**
 * 7. Cancel a Razorpay Subscription
 */
export async function cancelRazorpaySubscription(
  subscriptionId: string,
  cancelAtCycleEnd: boolean = true
) {
  const config = getRazorpayConfig();
  if (!config.isConfigured) {
    throw new Error("Razorpay is not configured");
  }

  const res = await fetch(`https://api.razorpay.com/v1/subscriptions/${subscriptionId}/cancel`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getAuthHeader(config),
    },
    body: JSON.stringify({
      cancel_at_cycle_end: cancelAtCycleEnd ? 1 : 0,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.description || "Failed to cancel subscription");
  }

  return data;
}
