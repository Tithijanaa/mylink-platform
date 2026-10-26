import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolveUserWorkspaceId } from "@/lib/services/subscription";
import {
  getRazorpayConfig,
  createRazorpaySubscription,
  createRazorpayOrder,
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
    const { workspace_id, type = "subscription" } = body;

    const workspaceId = await resolveUserWorkspaceId(user.id, workspace_id);
    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    const config = getRazorpayConfig();

    if (!config.isConfigured) {
      return NextResponse.json(
        {
          error: "Razorpay credentials missing. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local",
          code: "RAZORPAY_CONFIG_MISSING",
          planId: config.planId,
        },
        { status: 400 }
      );
    }

    const userEmail = user.email || "";
    const userName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "Creator";

    if (type === "subscription") {
      // 1. Card Subscriptions (Automatic monthly renewals, ₹299/month)
      const sub = await createRazorpaySubscription({
        workspaceId,
        userId: user.id,
        customerEmail: userEmail,
        customerName: userName,
      });

      return NextResponse.json({
        success: true,
        type: "subscription",
        subscription_id: sub.subscriptionId,
        key_id: config.keyId,
        plan_id: sub.planId,
        amount: 29900, // 299 INR in paise
        currency: "INR",
        name: "MyLink AI",
        description: "MyLink Pro - Monthly Auto-Renew Subscription (₹299/mo)",
        prefill: {
          name: userName,
          email: userEmail,
        },
      });
    } else {
      // 2. One-Time UPI Payments (₹299 for 30-day access, manual monthly renewal)
      const order = await createRazorpayOrder({
        workspaceId,
        userId: user.id,
        amountPaise: 29900,
        customerEmail: userEmail,
        customerName: userName,
      });

      return NextResponse.json({
        success: true,
        type: "order",
        order_id: order.orderId,
        key_id: config.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "MyLink AI",
        description: "MyLink Pro - 30-Day Pass (UPI / One-Time ₹299)",
        prefill: {
          name: userName,
          email: userEmail,
        },
      });
    }
  } catch (err: any) {
    console.error("Razorpay create error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to initialize payment with Razorpay" },
      { status: 500 }
    );
  }
}
