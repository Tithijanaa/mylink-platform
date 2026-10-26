import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { activateProSubscription, resolveUserWorkspaceId } from "@/lib/services/subscription";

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
    const {
      workspace_id,
      provider = "razorpay",
      payment_id,
      order_id,
      subscription_id,
      payment_type = subscription_id ? "card_subscription" : "upi_one_time",
      amount_paise = 29900,
      amount_cents,
    } = body;

    const workspaceId = await resolveUserWorkspaceId(user.id, workspace_id);
    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    // Capture payment and activate Pro plan in database
    const result = await activateProSubscription({
      workspaceId,
      userId: user.id,
      provider: provider as any,
      paymentType: payment_type,
      paymentId: payment_id || `pay_${Date.now()}`,
      orderId: order_id,
      subscriptionId: subscription_id,
      amountPaise: amount_paise ?? (amount_cents ? amount_cents * 100 : 29900),
    });

    return NextResponse.json({
      success: true,
      message: "Pro subscription successfully activated & recorded in database!",
      plan: "pro",
      workspaceId,
      entitlements: {
        maxAccounts: 2,
        canUseCampaigns: true,
        aiCreditsLimit: 500,
      },
    });
  } catch (err: any) {
    console.error("Billing capture error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process payment capture" },
      { status: 500 }
    );
  }
}
