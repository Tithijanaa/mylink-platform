import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Fetch Campaign
    const { data: campaign, error: campErr } = await supabase
      .from("campaigns")
      .select(`
        *,
        social_account:social_accounts(id, name, username, avatar_url, account_type, status, headline, provider, expires_at)
      `)
      .eq("id", id)
      .single();

    if (campErr || !campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    // 2. Fetch all Posts in this campaign
    const { data: posts, error: postsErr } = await supabase
      .from("posts")
      .select(`
        *,
        media:post_media(*),
        schedule:post_schedules(*)
      `)
      .eq("campaign_id", id)
      .order("campaign_day_number", { ascending: true })
      .order("scheduled_at", { ascending: true });

    if (postsErr) {
      console.error("Error fetching campaign posts:", postsErr);
    }

    // Compute stats
    const stats = {
      total: posts?.length || 0,
      drafts: posts?.filter((p) => p.status === "draft").length || 0,
      scheduled: posts?.filter((p) => p.status === "scheduled").length || 0,
      published: posts?.filter((p) => p.status === "published").length || 0,
      failed: posts?.filter((p) => p.status === "failed").length || 0,
    };

    return NextResponse.json({
      success: true,
      campaign: {
        ...campaign,
        posts: posts || [],
        stats,
      },
    });
  } catch (err: any) {
    console.error("GET /api/campaigns/[id] error:", err);
    return NextResponse.json({ error: err.message || "Failed to fetch campaign" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, social_account_id, status, posting_time, brief, target_audience, tone } = body;

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (name !== undefined) updates.name = name;
    if (social_account_id !== undefined) updates.social_account_id = social_account_id;
    if (status !== undefined) updates.status = status;
    if (posting_time !== undefined) updates.posting_time = posting_time;
    if (brief !== undefined) updates.brief = brief;
    if (target_audience !== undefined) updates.target_audience = target_audience;
    if (tone !== undefined) updates.tone = tone;

    const { data: updatedCampaign, error: updateErr } = await supabase
      .from("campaigns")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }

    // If social_account_id changed, optionally propagate to all draft posts
    if (social_account_id !== undefined) {
      await supabase
        .from("posts")
        .update({ social_account_id })
        .eq("campaign_id", id)
        .eq("status", "draft");
    }

    return NextResponse.json({ success: true, campaign: updatedCampaign });
  } catch (err: any) {
    console.error("PATCH /api/campaigns/[id] error:", err);
    return NextResponse.json({ error: err.message || "Failed to update campaign" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Delete all draft/scheduled posts belonging to this campaign
    // (Preserve published posts by setting campaign_id = null if needed, or delete)
    await supabase
      .from("posts")
      .update({ campaign_id: null })
      .eq("campaign_id", id)
      .eq("status", "published");

    // Delete remaining non-published posts
    await supabase.from("posts").delete().eq("campaign_id", id);

    // 2. Delete Campaign record
    const { error: delErr } = await supabase.from("campaigns").delete().eq("id", id);

    if (delErr) {
      return NextResponse.json({ error: delErr.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Campaign and its unpublished posts deleted successfully.",
    });
  } catch (err: any) {
    console.error("DELETE /api/campaigns/[id] error:", err);
    return NextResponse.json({ error: err.message || "Failed to delete campaign" }, { status: 500 });
  }
}
