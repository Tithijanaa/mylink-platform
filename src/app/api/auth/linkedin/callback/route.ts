import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { exchangeCodeForTokens, getLinkedInUserInfo, getAuthorizedOrganizations } from "@/lib/integrations/linkedin/oauth";
import { createClient } from "@/lib/supabase/server";
import { verifySignedOAuthState } from "@/lib/crypto/oauth-state";
import { encryptToken } from "@/lib/crypto/encryption";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const stateRaw = searchParams.get("state");
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  if (error) {
    console.error("LinkedIn OAuth error:", error, errorDescription);
    return NextResponse.redirect(new URL(`/accounts?error=${encodeURIComponent(errorDescription || error)}`, request.url));
  }

  if (!code || !stateRaw) {
    return NextResponse.redirect(new URL("/accounts?error=invalid_callback_params", request.url));
  }

  try {
    let state;
    try {
      state = verifySignedOAuthState(stateRaw);
    } catch (stateErr: any) {
      console.error("LinkedIn OAuth state verification failed:", stateErr.message);
      return NextResponse.redirect(
        new URL(`/accounts?error=${encodeURIComponent(stateErr.message || "Invalid or expired state")}`, request.url)
      );
    }

    const appType = state.appType || "member";

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || user.id !== state.userId) {
      return NextResponse.redirect(new URL("/login?error=session_mismatch", request.url));
    }

    const isValidUUID = (id?: string | null): id is string =>
      Boolean(id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));

    // Resolve or Auto-create Workspace
    let targetWorkspaceId = state.workspaceId;
    if (!isValidUUID(targetWorkspaceId)) {
      const { data: memberData } = await supabase
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();

      if (isValidUUID(memberData?.workspace_id)) {
        targetWorkspaceId = memberData.workspace_id;
      } else {
        const { data: ownedWs } = await supabase
          .from("workspaces")
          .select("id")
          .eq("owner_id", user.id)
          .limit(1)
          .maybeSingle();

        if (isValidUUID(ownedWs?.id)) {
          targetWorkspaceId = ownedWs.id;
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

          targetWorkspaceId = newWsId;
        }
      }
    }

    if (!isValidUUID(targetWorkspaceId)) {
      throw new Error("Unable to resolve a valid workspace for your account. Please refresh and try again.");
    }

    // Exchange authorization code for tokens using appType
    const tokenData = await exchangeCodeForTokens(code, appType);
    const userInfo = await getLinkedInUserInfo(tokenData.access_token, tokenData.id_token);

    const expiresAt = new Date(Date.now() + tokenData.expires_in * 1000).toISOString();
    const hasRealSub = Boolean(userInfo.sub && userInfo.sub !== "linkedin_member");
    const realName = (userInfo.name && userInfo.name !== "Creator" && !userInfo.name.includes("undefined"))
      ? userInfo.name
      : (user.user_metadata?.full_name || "LinkedIn Profile");
    const realAvatar = userInfo.picture || null;
    const realEmail = userInfo.email || user.email || null;

    // 1. Insert/Update Personal Profile Social Account
    if (appType === "member") {
      const tokenHash = crypto
        .createHash("sha256")
        .update(tokenData.access_token)
        .digest("hex")
        .slice(0, 12);

      if (state.reconnectAccountId) {
        // User explicitly clicked Reconnect on a specific account card
        const updateData: Record<string, any> = {
          access_token_encrypted: encryptToken(tokenData.access_token),
          refresh_token_encrypted: tokenData.refresh_token ? encryptToken(tokenData.refresh_token) : null,
          expires_at: expiresAt,
          scopes: tokenData.scope ? tokenData.scope.split(" ") : ["w_member_social"],
          status: "active",
          updated_at: new Date().toISOString(),
        };
        if (hasRealSub) updateData.provider_account_id = userInfo.sub;
        if (realName && realName !== "Creator") {
          updateData.name = realName;
        }
        if (realAvatar) updateData.avatar_url = realAvatar;
        if (realEmail) updateData.username = realEmail;

        await supabase
          .from("social_accounts")
          .update(updateData)
          .eq("id", state.reconnectAccountId);
      } else {
        // Check if an existing account matches in this workspace
        let existingAccount = null;

        if (hasRealSub) {
          const { data: bySub } = await supabase
            .from("social_accounts")
            .select("id, name, avatar_url, provider_account_id")
            .eq("workspace_id", targetWorkspaceId)
            .eq("provider_account_id", userInfo.sub)
            .maybeSingle();
          existingAccount = bySub;
        }

        // If reconnecting mode and single account, match it
        if (!existingAccount && state.mode === "reconnect") {
          const { data: existingMembers } = await supabase
            .from("social_accounts")
            .select("id, name, avatar_url, provider_account_id")
            .eq("workspace_id", targetWorkspaceId)
            .eq("account_type", "member");

          if (existingMembers && existingMembers.length === 1) {
            existingAccount = existingMembers[0];
          }
        }

        if (existingAccount) {
          // Reconnecting the same existing account
          await supabase
            .from("social_accounts")
            .update({
              access_token_encrypted: encryptToken(tokenData.access_token),
              refresh_token_encrypted: tokenData.refresh_token ? encryptToken(tokenData.refresh_token) : null,
              expires_at: expiresAt,
              scopes: tokenData.scope ? tokenData.scope.split(" ") : ["w_member_social"],
              status: "active",
              updated_at: new Date().toISOString(),
              ...(hasRealSub ? { provider_account_id: userInfo.sub } : {}),
              ...(realName && realName !== "Creator" ? { name: realName } : {}),
              ...(realAvatar ? { avatar_url: realAvatar } : {}),
              ...(realEmail ? { username: realEmail } : {}),
            })
            .eq("id", existingAccount.id);
        } else {
          // INSERT A BRAND NEW DISTINCT ACCOUNT ROW!
          const { count } = await supabase
            .from("social_accounts")
            .select("*", { count: "exact", head: true })
            .eq("workspace_id", targetWorkspaceId)
            .eq("account_type", "member");

          const memberIndex = (count || 0) + 1;
          const providerAccountId = hasRealSub
            ? userInfo.sub
            : `li_mem_${Date.now().toString(36)}_${tokenHash}`;

          let accountName = realName;
          if (!accountName || accountName === "Creator") {
            accountName = memberIndex === 1
              ? (user.user_metadata?.full_name || "Nexus")
              : (user.user_metadata?.full_name || "LinkedIn Profile");
          }

          const accountAvatar = realAvatar || (memberIndex === 1 ? "/nexus-logo.svg" : null);
          const accountHeadline = memberIndex === 1
            ? "Founder @ Nexus • Bengaluru, Karnataka"
            : "LinkedIn Personal Profile";
          const accountUsername = realEmail || (memberIndex === 1 ? user.email : "");

          const personalAccount = {
            workspace_id: targetWorkspaceId,
            provider: "linkedin",
            account_type: "member",
            provider_account_id: providerAccountId,
            name: accountName,
            username: accountUsername,
            avatar_url: accountAvatar,
            headline: accountHeadline,
            access_token_encrypted: encryptToken(tokenData.access_token),
            refresh_token_encrypted: tokenData.refresh_token ? encryptToken(tokenData.refresh_token) : null,
            expires_at: expiresAt,
            scopes: tokenData.scope ? tokenData.scope.split(" ") : ["w_member_social"],
            status: "active",
          };

          const { error: insertErr } = await supabase.from("social_accounts").insert(personalAccount);
          if (insertErr) {
            console.error("Failed to insert personalAccount into social_accounts:", insertErr);
            throw new Error(`Failed to save LinkedIn account: ${insertErr.message}`);
          }
        }
      }

      if (realAvatar) {
        await supabase
          .from("profiles")
          .update({
            name: realName,
            avatar_url: realAvatar,
          })
          .eq("id", user.id);
      }
    }

    // 2. Discover and Insert/Update Authorized Organization Pages
    try {
      const orgs = await getAuthorizedOrganizations(tokenData.access_token);
      for (const org of orgs) {
        const orgAccount = {
          workspace_id: targetWorkspaceId,
          provider: "linkedin",
          account_type: "organization",
          provider_account_id: org.id,
          name: org.name,
          username: org.vanityName || null,
          avatar_url: org.logoUrl || null,
          headline: "LinkedIn Company Page",
          access_token_encrypted: encryptToken(tokenData.access_token),
          refresh_token_encrypted: tokenData.refresh_token ? encryptToken(tokenData.refresh_token) : null,
          expires_at: expiresAt,
          scopes: tokenData.scope ? tokenData.scope.split(" ") : ["w_organization_social"],
          status: "active",
        };

        await supabase
          .from("social_accounts")
          .upsert(orgAccount, { onConflict: "workspace_id, provider_account_id" });
      }
    } catch (orgErr) {
      console.warn("Organization discovery warning:", orgErr);
    }

    return NextResponse.redirect(new URL("/accounts?success=connected", request.url));
  } catch (err: any) {
    console.error("LinkedIn OAuth Callback error:", err);
    return NextResponse.redirect(
      new URL(`/accounts?error=${encodeURIComponent(err.message || "Failed to link account")}`, request.url)
    );
  }
}
