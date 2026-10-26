import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getWorkspaceEntitlements, resolveUserWorkspaceId } from "@/lib/services/subscription";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const requestedWsId = searchParams.get("workspace_id");
    const workspaceId = await resolveUserWorkspaceId(user.id, requestedWsId);

    if (!workspaceId) {
      return NextResponse.json({
        plan: "free",
        aiCreditsLimit: 10,
        aiCreditsUsed: 0,
        creditsRemaining: 10,
        canGenerateAI: true,
        canUseCampaigns: false,
        maxAccounts: 1,
        currentAccounts: 0,
        canConnectAccount: true,
      });
    }

    const entitlements = await getWorkspaceEntitlements(workspaceId);
    return NextResponse.json(entitlements);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch billing status" },
      { status: 500 }
    );
  }
}
