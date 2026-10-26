import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { FloatingAIButton } from "@/components/layout/floating-ai-button";
import { ReviewerBanner } from "@/components/layout/reviewer-banner";
import { createClient } from "@/lib/supabase/server";
import { getReviewerStatus } from "@/lib/services/reviewer";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Check if session belongs to a Razorpay Compliance Reviewer
  const reviewerStatus = await getReviewerStatus(user.id);
  if (reviewerStatus.isReviewer && !reviewerStatus.isActive) {
    redirect("/review-login?error=deactivated");
  }

  let workspaceName = "Personal Workspace";
  let userName = reviewerStatus.isReviewer
    ? reviewerStatus.reviewerName || "Compliance Reviewer"
    : "Creator";
  let avatarUrl: string | null = null;


  try {
    // 1. Fetch user profile
    let { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    // Auto-provision profile if it doesn't exist yet
    if (!profile) {
      const rawName =
        user.user_metadata?.full_name?.trim() ||
        user.user_metadata?.name?.trim() ||
        user.email?.split("@")[0] ||
        "Creator";
      const initialAvatar =
        user.user_metadata?.avatar_url ||
        user.user_metadata?.picture ||
        null;

      const { data: createdProfile } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            email: user.email || "",
            name: rawName,
            avatar_url: initialAvatar,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        )
        .select()
        .maybeSingle();

      if (createdProfile) {
        profile = createdProfile;
      }
    }

    // Resolve user display name and avatar
    const resolvedName =
      profile?.name ||
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "Creator";
    userName = resolvedName.replace("undefined", "").trim() || "Creator";
    avatarUrl =
      profile?.avatar_url ||
      user.user_metadata?.avatar_url ||
      user.user_metadata?.picture ||
      null;

    // 2. Fetch or resolve default workspace (never create duplicates)
    let activeWorkspace: { id: string; name: string } | null = null;

    if (reviewerStatus.isReviewer && reviewerStatus.demoWorkspaceId) {
      const { createAdminClient } = await import("@/lib/supabase/server");
      const admin = createAdminClient();
      const { data: demoWs } = await admin
        .from("workspaces")
        .select("id, name, plan")
        .eq("id", reviewerStatus.demoWorkspaceId)
        .maybeSingle();
      if (demoWs) {
        activeWorkspace = demoWs;
      }
    }

    if (!activeWorkspace) {
      // Check existing membership
      const { data: membership } = await supabase
        .from("workspace_members")
        .select("workspace:workspaces(id, name, plan)")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();


    if (
      membership?.workspace &&
      typeof membership.workspace === "object" &&
      "name" in membership.workspace &&
      "id" in membership.workspace
    ) {
      activeWorkspace = membership.workspace as any;
    } else {
      // Check if user already owns a workspace
      const { data: ownedWs } = await supabase
        .from("workspaces")
        .select("id, name, plan")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (ownedWs) {
        activeWorkspace = ownedWs;
        const { createAdminClient } = await import("@/lib/supabase/server");
        const admin = createAdminClient();
        await admin.from("workspace_members").upsert(
          { workspace_id: ownedWs.id, user_id: user.id, role: "owner" },
          { onConflict: "workspace_id,user_id" }
        );
      } else {
        // Only if user truly has NO workspace, create one
        const { createAdminClient } = await import("@/lib/supabase/server");
        const admin = createAdminClient();
        const { data: newWs } = await admin
          .from("workspaces")
          .insert({
            name: `${userName}'s Workspace`,
            owner_id: user.id,
            plan: "free",
          })
          .select("id, name")
          .maybeSingle();

        if (newWs) {
          activeWorkspace = newWs;
          await admin.from("workspace_members").insert({
            workspace_id: newWs.id,
            user_id: user.id,
            role: "owner",
          });
        }
      }
    }
    }

    if (activeWorkspace) {
      workspaceName = activeWorkspace.name;
    }


    // 3. Optional fallback to connected social account avatar if Google avatar is missing
    if (!avatarUrl) {
      const { data: socialAcc } = await supabase
        .from("social_accounts")
        .select("avatar_url, name")
        .not("avatar_url", "is", null)
        .limit(1)
        .maybeSingle();

      if (socialAcc?.avatar_url) {
        avatarUrl = socialAcc.avatar_url;
      }
    }
  } catch (err) {
    console.error("Dashboard layout user profile resolution notice:", err);
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        userName={userName}
        userEmail={user.email}
        avatarUrl={avatarUrl}
      />
      <div className="flex-1 flex flex-col min-w-0">
        {reviewerStatus.isReviewer && (
          <ReviewerBanner reviewerName={reviewerStatus.reviewerName} />
        )}
        <Header
          userName={userName}
          userEmail={user.email}
          workspaceName={workspaceName}
          avatarUrl={avatarUrl}
        />

        <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {children}
        </main>
        <FloatingAIButton />
      </div>
    </div>
  );
}
