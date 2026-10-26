import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string; postId: string }> }
) {
  try {
    const { id: campaignId, postId } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      content,
      hook,
      scheduled_at,
      status,
      social_account_id,
      media_storage_path,
      remove_media = false,
      title,
    } = body;

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (content !== undefined) updates.content = content;
    if (hook !== undefined) updates.campaign_hook = hook;
    if (title !== undefined) updates.title = title;
    if (scheduled_at !== undefined) updates.scheduled_at = scheduled_at;
    if (status !== undefined) updates.status = status;
    if (social_account_id !== undefined) updates.social_account_id = social_account_id;

    // 1. Update Post Record
    const { data: updatedPost, error: pErr } = await supabase
      .from("posts")
      .update(updates)
      .eq("id", postId)
      .eq("campaign_id", campaignId)
      .select()
      .single();

    if (pErr) {
      return NextResponse.json({ error: pErr.message }, { status: 400 });
    }

    // 2. Handle Media attachment
    if (remove_media) {
      await supabase.from("post_media").delete().eq("post_id", postId);
    } else if (media_storage_path) {
      // Upsert or replace media
      await supabase.from("post_media").delete().eq("post_id", postId);
      await supabase.from("post_media").insert({
        post_id: postId,
        storage_path: media_storage_path,
        media_type: "image",
        mime_type: "image/webp",
      });
    }

    // 3. Handle Schedule table sync if status changed to scheduled
    if (status === "scheduled" && scheduled_at) {
      const targetAccountId = social_account_id || updatedPost.social_account_id;
      if (targetAccountId) {
        await supabase.from("post_schedules").upsert(
          {
            post_id: postId,
            social_account_id: targetAccountId,
            scheduled_at: new Date(scheduled_at).toISOString(),
            status: "pending",
          },
          { onConflict: "post_id" }
        );
      }
    } else if (status === "draft") {
      await supabase.from("post_schedules").delete().eq("post_id", postId);
    }

    return NextResponse.json({ success: true, post: updatedPost });
  } catch (err: any) {
    console.error("PATCH /api/campaigns/[id]/posts/[postId] error:", err);
    return NextResponse.json({ error: err.message || "Failed to update campaign post" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string; postId: string }> }
) {
  try {
    const { id: campaignId, postId } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Delete associated media & schedules
    await supabase.from("post_media").delete().eq("post_id", postId);
    await supabase.from("post_schedules").delete().eq("post_id", postId);

    // 2. Delete Post
    const { error: delErr } = await supabase
      .from("posts")
      .delete()
      .eq("id", postId)
      .eq("campaign_id", campaignId);

    if (delErr) {
      return NextResponse.json({ error: delErr.message }, { status: 400 });
    }

    // 3. Update Campaign count
    const { count } = await supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("campaign_id", campaignId);

    await supabase
      .from("campaigns")
      .update({ total_posts: count || 0, updated_at: new Date().toISOString() })
      .eq("id", campaignId);

    return NextResponse.json({
      success: true,
      message: "Post removed from campaign successfully.",
      remainingCount: count || 0,
    });
  } catch (err: any) {
    console.error("DELETE /api/campaigns/[id]/posts/[postId] error:", err);
    return NextResponse.json({ error: err.message || "Failed to delete campaign post" }, { status: 500 });
  }
}
