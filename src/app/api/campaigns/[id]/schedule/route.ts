import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: campaignId } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { social_account_id } = body;

    // 1. Fetch Campaign
    const { data: campaign, error: campErr } = await supabase
      .from("campaigns")
      .select("*")
      .eq("id", campaignId)
      .single();

    if (campErr || !campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    // Resolve target account ID
    let targetAccountId = social_account_id || campaign.social_account_id;
    if (!targetAccountId) {
      const { data: defaultAcc } = await supabase
        .from("social_accounts")
        .select("id")
        .eq("status", "active")
        .limit(1)
        .maybeSingle();
      targetAccountId = defaultAcc?.id;
    }

    if (!targetAccountId) {
      return NextResponse.json(
        { error: "No active LinkedIn account found. Please connect an account first." },
        { status: 400 }
      );
    }

    // 2. Fetch all Draft Posts for this Campaign
    const { data: draftPosts, error: postsErr } = await supabase
      .from("posts")
      .select("id, scheduled_at, title")
      .eq("campaign_id", campaignId)
      .eq("status", "draft");

    if (postsErr || !draftPosts || draftPosts.length === 0) {
      return NextResponse.json(
        { error: "No draft posts found to schedule in this campaign." },
        { status: 400 }
      );
    }

    let scheduledCount = 0;

    // 3. Batch Update Posts to 'scheduled' and Insert Post Schedules
    for (const post of draftPosts) {
      const isoDate = post.scheduled_at || new Date().toISOString();

      const { error: updateErr } = await supabase
        .from("posts")
        .update({
          status: "scheduled",
          social_account_id: targetAccountId,
          scheduled_at: isoDate,
          updated_at: new Date().toISOString(),
        })
        .eq("id", post.id);

      if (!updateErr) {
        await supabase.from("post_schedules").upsert(
          {
            post_id: post.id,
            social_account_id: targetAccountId,
            scheduled_at: isoDate,
            status: "pending",
          },
          { onConflict: "post_id" }
        );
        scheduledCount++;
      }
    }

    // 4. Update Campaign status to 'scheduled'
    await supabase
      .from("campaigns")
      .update({
        status: "scheduled",
        social_account_id: targetAccountId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", campaignId);

    return NextResponse.json({
      success: true,
      scheduledCount,
      message: `Successfully scheduled ${scheduledCount} posts into your publishing queue!`,
    });
  } catch (err: any) {
    console.error("POST /api/campaigns/[id]/schedule error:", err);
    return NextResponse.json({ error: err.message || "Failed to batch schedule campaign" }, { status: 500 });
  }
}
