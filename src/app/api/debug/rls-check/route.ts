import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not logged in", userErr });
    }

    const { data: profile, error: profErr } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id);

    const { data: memberships, error: memErr } = await supabase
      .from("workspace_members")
      .select("*")
      .eq("user_id", user.id);

    const { data: ownedWorkspaces, error: ownedErr } = await supabase
      .from("workspaces")
      .select("*")
      .eq("owner_id", user.id);

    const { data: allWorkspaces, error: allWsErr } = await supabase
      .from("workspaces")
      .select("*");

    const { data: accounts, error: accErr } = await supabase
      .from("social_accounts")
      .select("*");

    return NextResponse.json({
      user: { id: user.id, email: user.email },
      profile: { data: profile, error: profErr },
      memberships: { data: memberships, error: memErr },
      ownedWorkspaces: { data: ownedWorkspaces, error: ownedErr },
      allWorkspaces: { data: allWorkspaces, error: allWsErr },
      accounts: { data: accounts, error: accErr },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message, stack: err.stack });
  }
}
