import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ posts: [] });
    }

    const { createAdminClient } = await import("@/lib/supabase/server");
    const admin = createAdminClient();

    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get("workspace_id");
    const status = searchParams.get("status");

    // Fetch all workspaces where user is an owner or member
    const [{ data: memberWorkspaces }, { data: ownedWorkspaces }] = await Promise.all([
      admin.from("workspace_members").select("workspace_id").eq("user_id", user.id),
      admin.from("workspaces").select("id").eq("owner_id", user.id),
    ]);

    const userWorkspaceIds = Array.from(
      new Set([
        ...(memberWorkspaces?.map((m: any) => m.workspace_id) || []),
        ...(ownedWorkspaces?.map((w: any) => w.id) || []),
      ])
    );

    let query = admin
      .from("posts")
      .select(`
        *,
        social_account:social_accounts(id, name, username, avatar_url, account_type, status, headline, provider, expires_at),
        media:post_media(*),
        analytics:post_analytics(*)
      `)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    const { getReviewerStatus } = await import("@/lib/services/reviewer");
    const rev = await getReviewerStatus(user.id);

    if (rev.isReviewer && rev.demoWorkspaceId) {
      query = query.eq("workspace_id", rev.demoWorkspaceId);
    } else {
      // Strictly enforce dedicated user isolation: only posts created/authored by this specific user
      query = query.eq("author_id", user.id);
      if (workspaceId) {
        query = query.eq("workspace_id", workspaceId);
      }
    }

    if (status && status !== "all") {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Deduplicate posts that have exact same provider_post_id or identical content
    const seenMap = new Set<string>();
    const deduplicatedPosts: any[] = [];

    for (const post of data || []) {
      const key = post.provider_post_id
        ? `prov:${post.provider_post_id}`
        : `post:${(post.content || "").trim().toLowerCase()}`;
      if (!seenMap.has(key)) {
        seenMap.add(key);
        const ana = Array.isArray(post.analytics) ? post.analytics[0] || null : post.analytics;
        deduplicatedPosts.push({
          ...post,
          analytics: ana ? [ana] : [],
        });
      }
    }

    return NextResponse.json({ posts: deduplicatedPosts });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      workspace_id,
      social_account_id,
      title,
      content,
      status = "draft",
      scheduled_at,
      media = [],
    } = body;

    if (!workspace_id) {
      return NextResponse.json({ error: "workspace_id is required" }, { status: 400 });
    }

    if (!content && media.length === 0) {
      return NextResponse.json({ error: "Post content or media is required" }, { status: 400 });
    }

    // 1. Create Post
    const { data: post, error: postErr } = await supabase
      .from("posts")
      .insert({
        workspace_id,
        social_account_id: social_account_id || null,
        author_id: user.id,
        title: title || null,
        content: content || "",
        status,
        scheduled_at: scheduled_at ? new Date(scheduled_at).toISOString() : null,
      })
      .select()
      .single();

    if (postErr) {
      return NextResponse.json({ error: postErr.message }, { status: 400 });
    }

    // 2. Insert Media Attachments if present
    if (media.length > 0) {
      const mediaInserts = media.map((m: any) => ({
        post_id: post.id,
        storage_path: m.storage_path,
        media_type: m.media_type || "image",
        mime_type: m.mime_type || null,
        file_size: m.file_size || null,
        width: m.width || null,
        height: m.height || null,
      }));

      await supabase.from("post_media").insert(mediaInserts);
    }

    // 3. Create Schedule record if status is scheduled
    if (status === "scheduled" && scheduled_at && social_account_id) {
      await supabase.from("post_schedules").insert({
        post_id: post.id,
        social_account_id,
        scheduled_at: new Date(scheduled_at).toISOString(),
        status: "pending",
      });
    }

    return NextResponse.json({ post }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to create post" }, { status: 500 });
  }
}
