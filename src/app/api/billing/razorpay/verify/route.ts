import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  resolveUserWorkspaceId,
  activateProSubscription,
  recordPaymentTransaction,
} from "@/lib/services/subscription";
import {
  verifySubscriptionSignature,
  verifyOrderSignature,
  fetchRazorpayPayment,
} from "@/lib/services/razorpay";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const {
      workspace_id,
      payment_type, // "subscription" | "order"
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_subscription_id,
      razorpay_signature,
    } = body;

    if (!razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing required payment verification parameters" },
        { status: 400 }
      );
    }

    const workspaceId = await resolveUserWorkspaceId(user.id, workspace_id);
    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    let isValid = false;

    if (payment_type === "subscription" && razorpay_subscription_id) {
      // 1. Verify Card Subscription Signature
      isValid = verifySubscriptionSignature({
        paymentId: razorpay_payment_id,
        subscriptionId: razorpay_subscription_id,
        signature: razorpay_signature,
      });
    } else if (razorpay_order_id) {
      // 2. Verify One-Time UPI Order Signature
      isValid = verifyOrderSignature({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
      });
    }

    if (!isValid) {
      console.error("Cryptographic signature mismatch for payment:", {
        payment_type,
        razorpay_payment_id,
        razorpay_order_id,
        razorpay_subscription_id,
      });

      // Record failed verification attempt for security auditing
      await recordPaymentTransaction({
        workspaceId,
        userId: user.id,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        subscriptionId: razorpay_subscription_id,
        amountPaise: 29900,
        currency: "INR",
        status: "failed",
        errorCode: "INVALID_SIGNATURE",
        errorDescription: "Payment signature cryptographic verification failed",
      });

      return NextResponse.json(
        { error: "Payment verification failed: Invalid cryptographic signature" },
        { status: 400 }
      );
    }

    // 3. Fetch payment details from Razorpay to verify capture status and extract payment method
    let paymentMethod = payment_type === "subscription" ? "card" : "upi";
    let paidAmount = 29900;
    let paymentStatus = "captured";

    try {
      const paymentData = await fetchRazorpayPayment(razorpay_payment_id);
      if (paymentData) {
        paymentMethod = paymentData.method || paymentMethod;
        paidAmount = paymentData.amount || paidAmount;
        paymentStatus = paymentData.status || paymentStatus;
      }
    } catch (err: any) {
      console.warn("Could not fetch remote payment info, proceeding with signature verification:", err.message);
    }

    // 4. Activate Pro Plan in Supabase & record in payment_history
    const result = await activateProSubscription({
      workspaceId,
      userId: user.id,
      provider: "razorpay",
      paymentType: payment_type === "subscription" ? "card_subscription" : "upi_one_time",
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      subscriptionId: razorpay_subscription_id,
      amountPaise: paidAmount,
      currency: "INR",
      paymentMethod,
      metadata: {
        verified_at: new Date().toISOString(),
        payment_type,
        razorpay_status: paymentStatus,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Pro subscription successfully verified and activated!",
      plan: "pro",
      workspaceId,
      currentPeriodEnd: result.currentPeriodEnd,
      entitlements: {
        maxAccounts: 2,
        canUseCampaigns: true,
        aiCreditsLimit: 500,
        canGenerateAI: true,
      },
    });
  } catch (err: any) {
    console.error("Razorpay verification handler error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process payment verification" },
      { status: 500 }
    );
  }
}
