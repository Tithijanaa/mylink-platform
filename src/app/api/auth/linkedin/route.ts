import { NextRequest, NextResponse } from "next/server";
import { getLinkedInAuthUrl } from "@/lib/integrations/linkedin/oauth";
import { createClient } from "@/lib/supabase/server";
import { createSignedOAuthState } from "@/lib/crypto/oauth-state";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(new URL("/login?error=unauthorized", request.url));
    }

    const { searchParams } = new URL(request.url);
    const appType = (searchParams.get("type") === "organization" ? "organization" : "member") as "member" | "organization";
    let workspaceId = searchParams.get("workspace_id") || "";

    // Check if relevant client ID is configured
    const clientId = appType === "organization"
      ? (process.env.LINKEDIN_ORG_CLIENT_ID || process.env.LINKEDIN_CLIENT_ID)
      : process.env.LINKEDIN_CLIENT_ID;

    if (!clientId) {
      return NextResponse.redirect(
        new URL("/accounts?error=missing_credentials", request.url)
      );
    }

    const isValidUUID = (id?: string | null): id is string =>
      Boolean(id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));

    // Automatically resolve or auto-create workspace if not a valid UUID
    if (!isValidUUID(workspaceId)) {
      const { data: member } = await supabase
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();

      if (isValidUUID(member?.workspace_id)) {
        workspaceId = member.workspace_id;
      } else {
        const { data: ownedWs } = await supabase
          .from("workspaces")
          .select("id")
          .eq("owner_id", user.id)
          .limit(1)
          .maybeSingle();

        if (isValidUUID(ownedWs?.id)) {
          workspaceId = ownedWs.id;
          await supabase.from("workspace_members").upsert(
            {
              workspace_id: ownedWs.id,
              user_id: user.id,
              role: "owner",
            },
            { onConflict: "workspace_id, user_id" }
          );
        } else {
          const userName = user.user_metadata?.full_name || user.email?.split("@")[0] || "My";
          
          // Ensure profile exists for foreign key constraint
          await supabase.from("profiles").upsert(
            {
              id: user.id,
              email: user.email || "",
              name: userName,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" }
          );

          // Generate UUID explicitly so we don't depend on .select() returning under RLS
          const newWsId = crypto.randomUUID();
          await supabase.from("workspaces").insert({
            id: newWsId,
            name: `${userName}'s Workspace`,
            owner_id: user.id,
            plan: "free",
          });

          await supabase.from("workspace_members").insert({
            workspace_id: newWsId,
            user_id: user.id,
            role: "owner",
          });

          workspaceId = newWsId;
        }
      }
    }

    const mode = searchParams.get("mode") || (searchParams.get("prompt") === "login" ? "add" : "connect");
    const reconnectId = searchParams.get("reconnect_id") || undefined;

    // Enforce account connection limit if adding a new account (not reconnecting)
    if (!reconnectId && workspaceId) {
      const { getWorkspaceEntitlements } = await import("@/lib/services/subscription");
      const entitlements = await getWorkspaceEntitlements(workspaceId);
      if (!entitlements.canConnectAccount) {
        const errorMsg = entitlements.plan === "free"
          ? "Free plan allows 1 connected LinkedIn account. Upgrade to Pro (₹299/mo) to connect up to 2 accounts."
          : "Pro plan limit of 2 connected LinkedIn accounts reached.";
        return NextResponse.redirect(
          new URL(`/accounts?error=limit_reached&msg=${encodeURIComponent(errorMsg)}`, request.url)
        );
      }
    }

    // Sign state with HMAC-SHA256 to guarantee integrity and prevent CSRF
    const state = createSignedOAuthState({
      userId: user.id,
      workspaceId: workspaceId,
      appType: appType,
      mode: mode,
      reconnectAccountId: reconnectId,
    });

    const promptParam = searchParams.get("prompt") || (searchParams.get("switch_account") === "true" ? "login" : undefined);
    const authUrl = getLinkedInAuthUrl(state, appType, undefined, promptParam);
    return NextResponse.redirect(authUrl);

  } catch (error: any) {
    console.error("LinkedIn OAuth Init error:", error);
    return NextResponse.redirect(
      new URL(
        `/accounts?error=${encodeURIComponent(error.message || "Failed to initialize LinkedIn OAuth")}`,
        request.url
      )
    );
  }
}
