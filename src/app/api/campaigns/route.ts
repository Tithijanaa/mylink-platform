import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Resolve workspace ID
    const { data: member } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    let workspaceId = member?.workspace_id;
    if (!workspaceId) {
      const { data: ws } = await supabase.from("workspaces").select("id").limit(1).maybeSingle();
      workspaceId = ws?.id;
    }

    if (!workspaceId) {
      return NextResponse.json({ success: true, campaigns: [] });
    }

    // 1. Fetch campaigns
    const { data: campaigns, error: campErr } = await supabase
      .from("campaigns")
      .select(`
        *,
        social_account:social_accounts(id, name, username, avatar_url, account_type, status)
      `)
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (campErr) {
      // If table doesn't exist yet
      if (campErr.code === "PGRST205" || campErr.message?.includes("does not exist")) {
        return NextResponse.json({
          success: true,
          campaigns: [],
          migrationRequired: true,
          message: "Please run the campaigns database migration in Supabase SQL Editor.",
        });
      }
      return NextResponse.json({ error: campErr.message }, { status: 400 });
    }

    if (!campaigns || campaigns.length === 0) {
      return NextResponse.json({ success: true, campaigns: [] });
    }

    // 2. Aggregate post stats for each campaign
    const campaignIds = campaigns.map((c) => c.id);
    const { data: posts } = await supabase
      .from("posts")
      .select("id, campaign_id, status, scheduled_at, published_at")
      .in("campaign_id", campaignIds);

    const statsByCamp: Record<string, { total: number; drafts: number; scheduled: number; published: number; failed: number }> = {};
    for (const c of campaigns) {
      statsByCamp[c.id] = { total: 0, drafts: 0, scheduled: 0, published: 0, failed: 0 };
    }

    if (posts) {
      for (const p of posts) {
        if (p.campaign_id && statsByCamp[p.campaign_id]) {
          const s = statsByCamp[p.campaign_id];
          s.total++;
          if (p.status === "draft") s.drafts++;
          else if (p.status === "scheduled") s.scheduled++;
          else if (p.status === "published") s.published++;
          else if (p.status === "failed") s.failed++;
        }
      }
    }

    const enrichedCampaigns = campaigns.map((c) => ({
      ...c,
      total_posts: statsByCamp[c.id]?.total || c.total_posts || 0,
      stats: statsByCamp[c.id] || { total: 0, drafts: 0, scheduled: 0, published: 0, failed: 0 },
    }));

    return NextResponse.json({ success: true, campaigns: enrichedCampaigns });
  } catch (err: any) {
    console.error("GET /api/campaigns error:", err);
    return NextResponse.json({ error: err.message || "Failed to load campaigns" }, { status: 500 });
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
      name,
      brief,
      website_url,
      target_audience,
      tone,
      posting_mode = "weekdays",
      custom_days = [1, 2, 3, 4, 5],
      posting_time = "09:00",
      start_date,
      end_date,
      social_account_id,
      posts = [],
    } = body;

    // Resolve workspace ID
    const { data: member } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    let workspaceId = member?.workspace_id;
    if (!workspaceId) {
      const { data: ws } = await supabase.from("workspaces").select("id").limit(1).maybeSingle();
      workspaceId = ws?.id;
    }

    if (!workspaceId) {
      return NextResponse.json({ error: "No workspace found" }, { status: 400 });
    }

    // 1. Insert Campaign Record
    const { data: newCampaign, error: campErr } = await supabase
      .from("campaigns")
      .insert({
        workspace_id: workspaceId,
        created_by: user.id,
        social_account_id: social_account_id || null,
        name: name || "Growth Campaign",
        brief: brief || "",
        website_url: website_url || null,
        target_audience: target_audience || null,
        tone: tone || null,
        posting_mode,
        custom_days,
        posting_time,
        start_date: start_date || new Date().toISOString().split("T")[0],
        end_date: end_date || new Date().toISOString().split("T")[0],
        status: "draft",
        total_posts: posts.length,
      })
      .select()
      .single();

    if (campErr) {
      return NextResponse.json({ error: campErr.message }, { status: 400 });
    }

    // 2. Insert Posts linked to this Campaign
    let insertedPosts: any[] = [];
    if (posts.length > 0) {
      const postRows = posts.map((p: any, idx: number) => {
        const dateTimeString = `${p.date}T${p.time || posting_time}:00`;
        const scheduledDate = new Date(dateTimeString);
        const isoDate = isNaN(scheduledDate.getTime()) ? null : scheduledDate.toISOString();

        return {
          workspace_id: workspaceId,
          social_account_id: social_account_id || null,
          author_id: user.id,
          campaign_id: newCampaign.id,
          campaign_day_number: p.day_number || idx + 1,
          campaign_pillar: p.pillar || null,
          campaign_archetype: p.archetype || null,
          campaign_hook: p.hook || null,
          campaign_why_it_works: p.why_it_works || null,
          campaign_image_prompt: p.suggested_image_prompt || null,
          title: p.angle_title || p.pillar || `Day ${idx + 1} Campaign Post`,
          content: p.content || "",
          status: "draft",
          scheduled_at: isoDate,
        };
      });

      const { data: createdPosts, error: postsErr } = await supabase
        .from("posts")
        .insert(postRows)
        .select();

      if (postsErr) {
        console.error("Failed to insert campaign posts:", postsErr);
      } else if (createdPosts) {
        insertedPosts = createdPosts;

        // Insert media attachments if posts had suggested_image_url
        for (let i = 0; i < posts.length; i++) {
          const raw = posts[i];
          const created = createdPosts[i];
          if (raw?.suggested_image_url && created) {
            await supabase.from("post_media").insert({
              post_id: created.id,
              storage_path: raw.suggested_image_url,
              media_type: "image",
              mime_type: "image/webp",
            });
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      campaign: newCampaign,
      posts: insertedPosts,
      message: `Campaign saved as draft with ${insertedPosts.length} posts.`,
    });
  } catch (err: any) {
    console.error("POST /api/campaigns error:", err);
    return NextResponse.json({ error: err.message || "Failed to create campaign" }, { status: 500 });
  }
}
