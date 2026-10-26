import { NextRequest, NextResponse } from "next/server";
import {
  verifyWebhookSignature,
  getRazorpayConfig,
} from "@/lib/services/razorpay";
import {
  isWebhookEventProcessed,
  recordWebhookEvent,
  activateProSubscription,
  renewSubscriptionPeriod,
  recordPaymentTransaction,
  cancelSubscriptionInDb,
} from "@/lib/services/subscription";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    const eventIdHeader = request.headers.get("x-razorpay-event-id");

    const config = getRazorpayConfig();

    // 1. Verify Cryptographic Signature
    if (config.webhookSecret) {
      if (!signature) {
        console.error("Razorpay webhook rejected: missing x-razorpay-signature header");
        return NextResponse.json({ error: "Missing webhook signature" }, { status: 400 });
      }

      const isValid = verifyWebhookSignature(rawBody, signature);
      if (!isValid) {
        console.error("Razorpay webhook rejected: invalid signature");
        return NextResponse.json({ error: "Invalid cryptographic signature" }, { status: 400 });
      }
    } else {
      console.warn("RAZORPAY_WEBHOOK_SECRET is not configured. Skipping HMAC check in development.");
    }

    // 2. Parse Event Payload
    const payload = JSON.parse(rawBody);
    const eventType = payload.event;
    const eventId = eventIdHeader || payload.event_id || payload.id || `evt_${Date.now()}`;

    // 3. Duplicate-Event Protection (Idempotency)
    const isDuplicate = await isWebhookEventProcessed(eventId);
    if (isDuplicate) {
      console.log(`Duplicate webhook event ignored: ${eventId} (${eventType})`);
      return NextResponse.json({ received: true, duplicate: true });
    }

    const admin = createAdminClient();

    // 4. Handle Specific Event Types
    switch (eventType) {
      // --- Recurring Subscription Renewal Charged ---
      case "subscription.charged": {
        const subData = payload.payload?.subscription?.entity;
        const paymentData = payload.payload?.payment?.entity;

        const subId = subData?.id;
        const notes = subData?.notes || paymentData?.notes || {};
        let workspaceId = notes.workspace_id;

        // If workspaceId is not in notes, look up by subscription ID in Supabase
        if (!workspaceId && subId) {
          const { data: existingSub } = await admin
            .from("subscriptions")
            .select("workspace_id")
            .eq("razorpay_subscription_id", subId)
            .maybeSingle();

          workspaceId = existingSub?.workspace_id;
        }

        if (workspaceId) {
          const paymentId = paymentData?.id || `pay_${Date.now()}`;
          const amountPaise = paymentData?.amount || 29900;
          const currency = paymentData?.currency || "INR";
          const method = paymentData?.method || "card";

          await renewSubscriptionPeriod({
            workspaceId,
            paymentId,
            orderId: paymentData?.order_id || null,
            subscriptionId: subId,
            amountPaise,
            currency,
            method,
          });

          console.log(`Successfully renewed subscription for workspace ${workspaceId}`);
        }
        break;
      }

      // --- Subscription Activated / Authenticated ---
      case "subscription.activated":
      case "subscription.authenticated": {
        const subData = payload.payload?.subscription?.entity;
        const paymentData = payload.payload?.payment?.entity;
        const subId = subData?.id;
        const notes = subData?.notes || paymentData?.notes || {};
        let workspaceId = notes.workspace_id;
        const userId = notes.user_id || "";

        if (!workspaceId && subId) {
          const { data: existingSub } = await admin
            .from("subscriptions")
            .select("workspace_id")
            .eq("razorpay_subscription_id", subId)
            .maybeSingle();

          workspaceId = existingSub?.workspace_id;
        }

        if (workspaceId) {
          await activateProSubscription({
            workspaceId,
            userId,
            provider: "razorpay",
            paymentType: "card_subscription",
            paymentId: paymentData?.id || subId,
            subscriptionId: subId,
            amountPaise: 29900,
            currency: "INR",
            paymentMethod: paymentData?.method || "card",
            metadata: {
              event: eventType,
              sub_status: subData?.status,
            },
          });
        }
        break;
      }

      // --- One-Time Order Payment Captured ---
      case "payment.captured": {
        const payment = payload.payload?.payment?.entity;
        const notes = payment?.notes || {};
        const workspaceId = notes.workspace_id;
        const userId = notes.user_id || "";
        const billingType = notes.billing_type;

        if (workspaceId) {
          // If this was an order or one-time payment
          if (billingType === "one_time_upi" || payment?.order_id) {
            await activateProSubscription({
              workspaceId,
              userId,
              provider: "razorpay",
              paymentType: "upi_one_time",
              paymentId: payment.id,
              orderId: payment.order_id,
              amountPaise: payment.amount || 29900,
              currency: payment.currency || "INR",
              paymentMethod: payment.method || "upi",
              metadata: {
                event: eventType,
                method: payment.method,
              },
            });
          } else {
            // Log in payment_history
            await recordPaymentTransaction({
              workspaceId,
              userId: userId || null,
              paymentId: payment.id,
              orderId: payment.order_id || null,
              amountPaise: payment.amount || 29900,
              currency: payment.currency || "INR",
              status: "captured",
              method: payment.method || "card",
              description: "Razorpay payment captured",
            });
          }
        }
        break;
      }

      // --- Payment Failed ---
      case "payment.failed": {
        const payment = payload.payload?.payment?.entity;
        const notes = payment?.notes || {};
        const workspaceId = notes.workspace_id;

        if (workspaceId) {
          await recordPaymentTransaction({
            workspaceId,
            userId: notes.user_id || null,
            paymentId: payment.id,
            orderId: payment.order_id || null,
            amountPaise: payment.amount || 29900,
            currency: payment.currency || "INR",
            status: "failed",
            method: payment.method || null,
            errorCode: payment.error_code || "PAYMENT_FAILED",
            errorDescription: payment.error_description || "Payment attempt failed",
          });
        }
        break;
      }

      // --- Subscription Cancelled ---
      case "subscription.cancelled": {
        const subData = payload.payload?.subscription?.entity;
        const subId = subData?.id;
        let workspaceId = subData?.notes?.workspace_id;

        if (!workspaceId && subId) {
          const { data: existingSub } = await admin
            .from("subscriptions")
            .select("workspace_id")
            .eq("razorpay_subscription_id", subId)
            .maybeSingle();

          workspaceId = existingSub?.workspace_id;
        }

        if (workspaceId) {
          await cancelSubscriptionInDb(workspaceId);
          console.log(`Marked subscription canceled for workspace ${workspaceId}`);
        }
        break;
      }

      // --- Subscription Halted / Past Due ---
      case "subscription.halted":
      case "subscription.pending": {
        const subData = payload.payload?.subscription?.entity;
        const subId = subData?.id;
        let workspaceId = subData?.notes?.workspace_id;

        if (!workspaceId && subId) {
          const { data: existingSub } = await admin
            .from("subscriptions")
            .select("workspace_id")
            .eq("razorpay_subscription_id", subId)
            .maybeSingle();

          workspaceId = existingSub?.workspace_id;
        }

        if (workspaceId) {
          await admin
            .from("subscriptions")
            .update({
              status: "past_due",
              updated_at: new Date().toISOString(),
            })
            .eq("workspace_id", workspaceId);
        }
        break;
      }

      default:
        console.log(`Unhandled Razorpay event: ${eventType}`);
    }

    // 5. Store processed event for duplicate protection
    await recordWebhookEvent({
      eventId,
      eventType,
      provider: "razorpay",
      status: "processed",
      payload: {
        event: eventType,
        id: eventId,
        created_at: new Date().toISOString(),
      },
    });

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("Razorpay webhook handler error:", err);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 400 });
  }
}
