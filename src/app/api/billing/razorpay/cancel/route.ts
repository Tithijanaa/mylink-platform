import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolveUserWorkspaceId, cancelSubscriptionInDb } from "@/lib/services/subscription";
import { cancelRazorpaySubscription } from "@/lib/services/razorpay";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { workspace_id } = body;

    const workspaceId = await resolveUserWorkspaceId(user.id, workspace_id);
    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    // 1. Fetch current subscription
    const { data: sub } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("workspace_id", workspaceId)
      .maybeSingle();

    if (!sub || sub.status !== "active") {
      return NextResponse.json(
        { error: "No active subscription found to cancel" },
        { status: 400 }
      );
    }

    // 2. If it's a Razorpay recurring subscription, cancel in Razorpay
    const subId = sub.razorpay_subscription_id || sub.subscription_id;
    if (sub.payment_provider === "razorpay" && subId && sub.payment_method === "card_subscription") {
      try {
        await cancelRazorpaySubscription(subId, true); // cancel at cycle end
      } catch (err: any) {
        console.warn("Could not cancel on Razorpay side:", err.message);
      }
    }

    // 3. Mark as canceled in database (preserves Pro access until current_period_end)
    await cancelSubscriptionInDb(workspaceId);

    return NextResponse.json({
      success: true,
      message: "Subscription canceled. Your Pro access remains active until the end of your billing cycle.",
      currentPeriodEnd: sub.current_period_end,
    });
  } catch (err: any) {
    console.error("Cancel subscription error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to cancel subscription" },
      { status: 500 }
    );
  }
}
