import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const body = await request.json();
    const { posts, social_account_id, workspace_id: reqWorkspaceId } = body;

    if (!Array.isArray(posts) || posts.length === 0) {
      return NextResponse.json({ error: "No posts provided to schedule" }, { status: 400 });
    }

    // Resolve workspace ID
    let workspaceId = reqWorkspaceId;
    if (!workspaceId && user) {
      const { data: member } = await supabase
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle();
      if (member) workspaceId = member.workspace_id;
    }

    if (!workspaceId) {
      const { data: ws } = await supabase.from("workspaces").select("id").limit(1).maybeSingle();
      workspaceId = ws?.id;
    }

    // Resolve social account ID
    let accountId = social_account_id;
    if (!accountId) {
      const { data: acc } = await supabase
        .from("social_accounts")
        .select("id")
        .eq("status", "active")
        .limit(1)
        .maybeSingle();
      accountId = acc?.id;
    }

    let scheduledCount = 0;

    for (const p of posts) {
      try {
        const dateTimeString = `${p.date}T${p.time || "09:00"}:00`;
        const scheduledDate = new Date(dateTimeString);
        const isoDate = isNaN(scheduledDate.getTime())
          ? new Date().toISOString()
          : scheduledDate.toISOString();

        // 1. Insert Post
        const { data: newPost, error: pErr } = await supabase
          .from("posts")
          .insert({
            workspace_id: workspaceId,
            social_account_id: accountId || null,
            author_id: user?.id || null,
            title: p.angle_title || p.pillar || "Campaign Post",
            content: p.content,
            status: "scheduled",
            scheduled_at: isoDate,
          })
          .select("id")
          .single();

        if (pErr || !newPost) {
          console.error("Batch schedule post insert error:", pErr);
          continue;
        }

        // 2. Insert Post Schedule
        if (accountId) {
          await supabase.from("post_schedules").insert({
            post_id: newPost.id,
            social_account_id: accountId,
            scheduled_at: isoDate,
            status: "pending",
          });
        }

        // 3. Insert Image if present
        if (p.suggested_image_url) {
          await supabase.from("post_media").insert({
            post_id: newPost.id,
            storage_path: p.suggested_image_url,
            media_type: "image",
          });
        }

        scheduledCount++;
      } catch (postErr) {
        console.error("Error scheduling individual campaign post:", postErr);
      }
    }

    return NextResponse.json({
      success: true,
      scheduledCount,
      message: `Successfully scheduled ${scheduledCount} campaign posts into your publishing queue!`,
    });
  } catch (err: any) {
    console.error("Batch schedule API error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to batch schedule campaign" },
      { status: 500 }
    );
  }
}
