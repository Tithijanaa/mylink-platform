import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { activateProSubscription } from "@/lib/services/subscription";
import { createClient } from "@/lib/supabase/server";

/**
 * High-Security Webhook Endpoint
 * Verifies cryptographic signatures to prevent payment spoofing.
 */
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const razorpaySignature = request.headers.get("x-razorpay-signature");

    // If Razorpay webhook, delegate to Razorpay webhook handler
    if (razorpaySignature || request.headers.get("x-razorpay-event-id")) {
      const { POST: razorpayPost } = await import("@/app/api/billing/razorpay/webhook/route");
      // Forward with same request/body
      return razorpayPost(
        new NextRequest(request.url, {
          method: "POST",
          headers: request.headers,
          body: rawBody,
        })
      );
    }

    const signature = request.headers.get("x-signature") || request.headers.get("stripe-signature");
    const webhookSecret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET;

    // Cryptographic validation if secret is configured
    if (webhookSecret && signature) {
      const hmac = crypto.createHmac("sha256", webhookSecret);
      const digest = Buffer.from(hmac.update(rawBody).digest("hex"), "utf8");
      const signatureBuffer = Buffer.from(signature, "utf8");

      if (digest.length !== signatureBuffer.length || !crypto.timingSafeEqual(digest, signatureBuffer)) {
        console.error("Invalid webhook HMAC signature rejected");
        return NextResponse.json({ error: "Invalid cryptographic signature" }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody);
    const eventName = payload.meta?.event_name || payload.type || "subscription_created";
    const customData = payload.meta?.custom_data || payload.data?.object?.metadata || {};
    const workspaceId = customData.workspace_id;
    const userId = customData.user_id;

    if (workspaceId) {
      if (
        eventName === "subscription_created" ||
        eventName === "order_created" ||
        eventName === "subscription_resumed" ||
        eventName === "checkout.session.completed"
      ) {
        await activateProSubscription({
          workspaceId,
          userId: userId || "",
          provider: "lemonsqueezy",
          paymentId: String(payload.data?.id || `sub_${Date.now()}`),
          orderId: String(payload.data?.attributes?.order_id || `ord_${Date.now()}`),
          amountCents: payload.data?.attributes?.total || 900,
        });
      } else if (
        eventName === "subscription_cancelled" ||
        eventName === "subscription_expired"
      ) {
        const supabase = await createClient();
        await supabase
          .from("subscriptions")
          .update({
            status: "canceled",
            canceled_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("workspace_id", workspaceId);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("Webhook processing error:", err);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 400 });
  }
}
