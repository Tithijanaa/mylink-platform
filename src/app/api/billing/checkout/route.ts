import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolveUserWorkspaceId } from "@/lib/services/subscription";
import { createLemonSqueezyCheckout, getLemonSqueezyConfig } from "@/lib/services/lemonsqueezy";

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
    const { workspace_id, redirect_url } = body;

    const workspaceId = await resolveUserWorkspaceId(user.id, workspace_id);
    if (!workspaceId) {
      return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
    }

    const provider = body.provider || "razorpay";
    if (provider === "razorpay") {
      const { POST: razorpayCreate } = await import("@/app/api/billing/razorpay/create/route");
      return razorpayCreate(request);
    }

    const config = getLemonSqueezyConfig();
    if (!config.apiKey) {
      return NextResponse.json(
        {
          error: "Lemon Squeezy API Key is missing. Please set LEMON_SQUEEZY_API_KEY in .env.local",
          code: "CONFIG_MISSING",
        },
        { status: 400 }
      );
    }

    const userName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "Creator";

    const origin =
      redirect_url ||
      request.nextUrl.origin ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    const result = await createLemonSqueezyCheckout({
      userId: user.id,
      workspaceId,
      userEmail: user.email,
      userName,
      redirectUrl: origin,
    });

    return NextResponse.json({
      success: true,
      url: result.url,
      checkoutId: result.checkoutId,
      variantId: result.variantId,
    });
  } catch (err: any) {
    console.error("Lemon Squeezy Checkout error:", err);
    return NextResponse.json(
      {
        error: err.message || "Failed to initiate Lemon Squeezy checkout",
        isNoVariant: err.message?.includes("NO_VARIANT_FOUND"),
      },
      { status: 400 }
    );
  }
}
