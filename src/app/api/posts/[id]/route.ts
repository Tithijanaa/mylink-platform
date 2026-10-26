import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { decryptToken } from "@/lib/crypto/encryption";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: post, error } = await supabase
      .from("posts")
      .select(`
        *,
        social_account:social_accounts(id, name, username, avatar_url, account_type, status, headline, provider, expires_at),
        media:post_media(*),
        analytics:post_analytics(*)
      `)
      .eq("id", id)
      .single();

    if (error || !post) {
      return NextResponse.json({ error: error?.message || "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch post" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const updateData: Record<string, any> = {};

    if (body.content !== undefined) updateData.content = body.content;
    if (body.title !== undefined) updateData.title = body.title;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.social_account_id !== undefined) updateData.social_account_id = body.social_account_id;
    if (body.scheduled_at !== undefined) {
      updateData.scheduled_at = body.scheduled_at ? new Date(body.scheduled_at).toISOString() : null;
    }

    const { data: post, error } = await supabase
      .from("posts")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Update or insert schedule if scheduled_at changed
    if (body.scheduled_at && post.social_account_id) {
      await supabase
        .from("post_schedules")
        .upsert(
          {
            post_id: post.id,
            social_account_id: post.social_account_id,
            scheduled_at: new Date(body.scheduled_at).toISOString(),
            status: "pending",
          },
          { onConflict: "post_id" }
        );
    }

    return NextResponse.json({ post });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Fetch post to check if it's published to LinkedIn
    const { data: post } = await supabase
      .from("posts")
      .select("id, provider_post_id, social_account:social_accounts(access_token_encrypted)")
      .eq("id", id)
      .single();

    let deletedFromLinkedIn = false;
    let linkedInMsg = "";

    // 2. If published on LinkedIn, delete it from LinkedIn via REST API
    if (post && post.provider_post_id) {
      const account: any = Array.isArray(post.social_account)
        ? (post.social_account as any)[0]
        : post.social_account;
      const accessToken = decryptToken(account?.access_token_encrypted);
      if (accessToken) {
        const { deleteLinkedInPost } = await import("@/lib/integrations/linkedin/posts");
        const res = await deleteLinkedInPost({
          accessToken,
          postUrn: post.provider_post_id,
        });
        deletedFromLinkedIn = res.success;
        linkedInMsg = res.message || (res.success ? "Deleted from LinkedIn" : "LinkedIn delete failed");
      }
    }

    // 3. Delete from Supabase
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      deletedFromLinkedIn,
      message: deletedFromLinkedIn
        ? (linkedInMsg || "Post deleted from LinkedIn and workspace.")
        : "Post deleted from workspace.",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete post" }, { status: 500 });
  }
}
