import { createAdminClient } from "@/lib/supabase/server";

export interface CreateReviewerInput {
  email: string;
  password: string;
  reviewerName?: string;
  notes?: string;
}

export interface ReviewerAccountRecord {
  id: string;
  email: string;
  reviewer_name: string;
  is_active: boolean;
  demo_workspace_id: string | null;
  notes: string | null;
  last_login_at: string | null;
  created_at: string;
}

/**
 * Ensure the dedicated Razorpay Demo Workspace exists and is populated with realistic
 * demonstration posts, analytics, and mock social profiles so the reviewer sees a complete product.
 */
export async function ensureDemoReviewerWorkspace(): Promise<string> {
  const admin = createAdminClient();

  // 1. Check if demo workspace already exists
  const { data: existingWs } = await admin
    .from("workspaces")
    .select("id, name")
    .ilike("name", "%Razorpay Review%")
    .limit(1)
    .maybeSingle();

  if (existingWs) {
    return existingWs.id;
  }

  // 2. Create the demo workspace
  // Uses a system placeholder owner ID or null
  const { data: newWs, error: wsErr } = await admin
    .from("workspaces")
    .insert({
      name: "MyLink Demo Workspace (Razorpay Review)",
      plan: "free", // Allows reviewer to inspect upgrading to ₹299/mo Pro plan
    })
    .select("id")
    .single();

  if (wsErr || !newWs) {
    throw new Error(`Failed to create demo workspace: ${wsErr?.message || "Unknown error"}`);
  }

  const workspaceId = newWs.id;

  try {
    // 3. Create mock LinkedIn social account for demo workspace
    const { data: demoAccount } = await admin
      .from("social_accounts")
      .insert({
        workspace_id: workspaceId,
        provider: "linkedin",
        account_type: "member",
        provider_account_id: "demo_reviewer_linkedin_id",
        name: "Alex Vance (Reviewer Demo Profile)",
        username: "alexvance-demo",
        avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        headline: "Founder & CEO at SynthIQ • LinkedIn Creator • AI Automation",
        status: "active",
        scopes: ["openid", "profile", "email", "w_member_social"],
      })
      .select("id")
      .single();

    const socialAccountId = demoAccount?.id || null;

    // 4. Seed 3 realistic demo posts (Published, Scheduled, Draft)
    const now = new Date();
    const publishedAt = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();
    const scheduledAt = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();

    // Post 1: Published viral breakdown
    const { data: pubPost } = await admin
      .from("posts")
      .insert({
        workspace_id: workspaceId,
        social_account_id: socialAccountId,
        content: `Why 85% of early-stage SaaS founders struggle to get traction on LinkedIn (and the 3 framework shifts that fixed it for us):\n\n1. Stop posting generic company updates. Nobody cares about feature releases until they understand the problem you solve.\n2. Write for 1 specific ICP pain point per post. Depth beats breadth.\n3. Turn customer support conversations into weekly lessons.\n\nWhat is your biggest bottleneck with LinkedIn content right now? Let's discuss in the comments below. 👇`,
        status: "published",
        published_at: publishedAt,
        provider_post_id: "urn:li:share:demo_987654321",
      })
      .select("id")
      .single();

    // Seed analytics for Post 1
    if (pubPost) {
      await admin.from("post_analytics").insert({
        post_id: pubPost.id,
        impressions: 14280,
        clicks: 892,
        likes: 342,
        comments: 58,
        shares: 24,
        engagement_rate: 0.092,
        fetched_at: now.toISOString(),
      });
    }

    // Post 2: Scheduled announcement
    await admin.from("posts").insert({
      workspace_id: workspaceId,
      social_account_id: socialAccountId,
      content: `The micro-SaaS pricing playbook in India for 2026 🇮🇳\n\nWhy we chose ₹299/month over high upfront pricing:\n- Frictionless adoption for indie creators\n- High retention with continuous AI workflow updates\n- UPI and recurring card checkout native integration\n\nFull teardown dropping tomorrow morning!`,
      status: "scheduled",
      scheduled_at: scheduledAt,
    });

    // Post 3: Draft AI post
    await admin.from("posts").insert({
      workspace_id: workspaceId,
      social_account_id: socialAccountId,
      content: `Draft: 5 AI Prompting Frameworks every tech founder should test this week to 10x content velocity without sounding like a robot.`,
      status: "draft",
    });
  } catch (seedErr) {
    console.warn("Notice: Demo post seeding partial warning (non-fatal):", seedErr);
  }

  return workspaceId;
}

/**
 * Create or provision a reviewer account securely using Supabase Auth.
 * Passwords are encrypted by Supabase Auth (bcrypt); never stored in plaintext.
 */
export async function createReviewerAccount(input: CreateReviewerInput): Promise<{
  id: string;
  email: string;
  demoWorkspaceId: string;
}> {
  const admin = createAdminClient();
  const reviewerName = input.reviewerName || "Razorpay Compliance Reviewer";

  // 1. Ensure demo workspace is ready
  const demoWorkspaceId = await ensureDemoReviewerWorkspace();

  // 2. Check if user already exists in auth
  const { data: usersList } = await admin.auth.admin.listUsers();
  const existingUser = usersList?.users?.find(
    (u) => u.email?.toLowerCase() === input.email.toLowerCase()
  );

  let userId: string;

  if (existingUser) {
    userId = existingUser.id;
    // Update password & metadata
    await admin.auth.admin.updateUserById(userId, {
      password: input.password,
      email_confirm: true,
      user_metadata: {
        name: reviewerName,
        is_reviewer: true,
        demo_workspace_id: demoWorkspaceId,
      },
      app_metadata: {
        is_reviewer: true,
        is_active: true,
      },
    });
  } else {
    // Create new Supabase Auth user
    const { data: newUser, error: createErr } = await admin.auth.admin.createUser({
      email: input.email,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        name: reviewerName,
        is_reviewer: true,
        demo_workspace_id: demoWorkspaceId,
      },
      app_metadata: {
        is_reviewer: true,
        is_active: true,
      },
    });

    if (createErr || !newUser.user) {
      throw new Error(`Failed to create reviewer in Supabase Auth: ${createErr?.message}`);
    }
    userId = newUser.user.id;
  }

  // 3. Upsert user profile
  await admin.from("profiles").upsert(
    {
      id: userId,
      email: input.email,
      name: reviewerName,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  // 4. Attach reviewer to Demo Workspace as viewer
  await admin.from("workspace_members").upsert(
    {
      workspace_id: demoWorkspaceId,
      user_id: userId,
      role: "viewer",
    },
    { onConflict: "workspace_id,user_id" }
  );

  // 5. Upsert into reviewer_accounts table if available
  try {
    await admin.from("reviewer_accounts").upsert(
      {
        id: userId,
        email: input.email,
        reviewer_name: reviewerName,
        is_active: true,
        demo_workspace_id: demoWorkspaceId,
        notes: input.notes || "Official credentials for Razorpay merchant verification",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
  } catch (tableErr) {
    console.warn("reviewer_accounts table upsert notice (fallback metadata used):", tableErr);
  }

  return { id: userId, email: input.email, demoWorkspaceId };
}

/**
 * Toggle reviewer account activation status (activate/deactivate)
 */
export async function setReviewerActiveStatus(userId: string, isActive: boolean): Promise<void> {
  const admin = createAdminClient();

  // 1. Update reviewer_accounts table
  try {
    await admin
      .from("reviewer_accounts")
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq("id", userId);
  } catch (err) {
    console.warn("Notice: reviewer_accounts update:", err);
  }

  // 2. Authoritative update in Supabase Auth metadata
  await admin.auth.admin.updateUserById(userId, {
    app_metadata: {
      is_reviewer: true,
      is_active: isActive,
    },
    user_metadata: {
      is_active: isActive,
    },
  });
}

/**
 * Reset password for a reviewer account securely
 */
export async function resetReviewerPassword(userId: string, newPassword: string): Promise<void> {
  const admin = createAdminClient();

  if (!newPassword || newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const { error } = await admin.auth.admin.updateUserById(userId, {
    password: newPassword,
  });

  if (error) {
    throw new Error(`Failed to reset password: ${error.message}`);
  }
}

/**
 * List all registered reviewer accounts for admin management
 */
export async function listReviewerAccounts(): Promise<ReviewerAccountRecord[]> {
  const admin = createAdminClient();

  try {
    const { data: rows, error } = await admin
      .from("reviewer_accounts")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && rows) {
      return rows as ReviewerAccountRecord[];
    }
  } catch (err) {
    console.warn("Notice: reading from reviewer_accounts table fallback:", err);
  }

  // Fallback: list from auth.admin
  const { data } = await admin.auth.admin.listUsers();
  const reviewerUsers = (data?.users || []).filter(
    (u) =>
      u.app_metadata?.is_reviewer === true ||
      u.user_metadata?.is_reviewer === true ||
      u.email?.includes("reviewer")
  );

  return reviewerUsers.map((u) => ({
    id: u.id,
    email: u.email || "",
    reviewer_name: u.user_metadata?.name || "Razorpay Compliance Reviewer",
    is_active: u.app_metadata?.is_active !== false,
    demo_workspace_id: u.user_metadata?.demo_workspace_id || null,
    notes: "Provisioned via Supabase Auth",
    last_login_at: u.last_sign_in_at || null,
    created_at: u.created_at,
  }));
}
