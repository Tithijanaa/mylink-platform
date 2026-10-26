import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Auto-provision profile and default workspace if needed
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const rawName =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.email?.split("@")[0] ||
            "Creator";
          const avatarUrl =
            user.user_metadata?.avatar_url ||
            user.user_metadata?.picture ||
            null;

          // 1. Ensure Profile exists in public.profiles
          await supabase.from("profiles").upsert(
            {
              id: user.id,
              email: user.email,
              name: rawName,
              avatar_url: avatarUrl,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" }
          );

          // 2. Ensure User belongs to at least one Workspace
          const { data: membership } = await supabase
            .from("workspace_members")
            .select("workspace_id")
            .eq("user_id", user.id)
            .limit(1)
            .maybeSingle();

          if (!membership) {
            const { data: newWs } = await supabase
              .from("workspaces")
              .insert({
                name: `${rawName}'s Workspace`,
                owner_id: user.id,
                plan: "free",
              })
              .select("id")
              .single();

            if (newWs) {
              await supabase.from("workspace_members").insert({
                workspace_id: newWs.id,
                user_id: user.id,
                role: "owner",
              });
            }
          }
        }
      } catch (provisionErr) {
        console.warn("User profile auto-provisioning note:", provisionErr);
      }

      const isLocalEnv = process.env.NODE_ENV === "development";
      const appUrl = process.env.NEXT_PUBLIC_APP_URL;
      const forwardedHost = request.headers.get("x-forwarded-host");
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (appUrl) {
        return NextResponse.redirect(`${appUrl.replace(/\/$/, "")}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // Return user to login with error if exchange fails
  const redirectBase = process.env.NEXT_PUBLIC_APP_URL || origin;
  return NextResponse.redirect(`${redirectBase.replace(/\/$/, "")}/login?error=oauth_error`);
}
