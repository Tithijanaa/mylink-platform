import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolveUserWorkspaceId, getWorkspacePaymentHistory } from "@/lib/services/subscription";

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
      return NextResponse.json({ payments: [] });
    }

    const history = await getWorkspacePaymentHistory(workspaceId);
    return NextResponse.json({ payments: history });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch payment history" },
      { status: 500 }
    );
  }
}
