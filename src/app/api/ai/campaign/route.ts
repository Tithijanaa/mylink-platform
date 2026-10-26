import { NextRequest, NextResponse } from "next/server";
import { generateFullMonthlyCampaign } from "@/lib/ai/campaign-planner";
import { scrapeWebsiteContext } from "@/lib/ai/website-scraper";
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

    const { getReviewerStatus } = await import("@/lib/services/reviewer");
    const revStatus = await getReviewerStatus(user.id);
    if (revStatus.isReviewer) {
      return NextResponse.json({
        success: true,
        site: {
          title: "MyLink AI - Creator Operating System",
          description: "AI-first platform for LinkedIn creators, founders, and marketing teams.",
          keywords: ["linkedin", "ai", "content", "scheduling"],
        },
      });
    }

    const url = request.nextUrl.searchParams.get("url");
    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const data = await scrapeWebsiteContext(url);
    return NextResponse.json({ success: true, site: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to inspect website" }, { status: 500 });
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

    // Reviewer API Guard: Completely protect Gemini API quota in campaign generation
    const { getReviewerStatus } = await import("@/lib/services/reviewer");
    const rev = await getReviewerStatus(user.id);
    if (rev.isReviewer) {
      return NextResponse.json({
        success: true,
        campaign: {
          name: "Q4 Creator Scaling Strategy (Reviewer Showcase)",
          strategy_summary: "Showcase Strategy: 3 high-impact founder posts demonstrating the AI campaign engine. Live Gemini API calls are disabled in reviewer test mode to protect live API quotas.",
          total_posts: 3,
          posts: [
            {
              day_of_week: "Monday",
              suggested_time: "09:00",
              theme: "Industry Insight",
              content: "The biggest shift in creator monetization for 2026: founders who share transparent building lessons retain 3x more customers than traditional ads.",
              hashtags: ["#SaaS", "#BuildingInPublic"],
            },
            {
              day_of_week: "Wednesday",
              suggested_time: "10:30",
              theme: "Framework Breakdown",
              content: "How we structured our ₹299/mo subscription tier with Razorpay to maximize Indian creator adoption without friction.",
              hashtags: ["#Pricing", "#StartupGrowth"],
            },
            {
              day_of_week: "Friday",
              suggested_time: "14:00",
              theme: "Weekly Reflection",
              content: "Top 3 lessons learned scaling creator workflows this month: automated scheduling beats manual daily posting every single time.",
              hashtags: ["#Productivity", "#IndieHacker"],
            },
          ],
        },
        isSavedToDb: false,
        isDemo: true,
      });
    }

    const body = await request.json();
    const {
      brief,
      website_url,
      target_audience,
      start_date,
      end_date,
      posting_mode = "weekdays",
      custom_days = [1, 2, 3, 4, 5],
      month,
      year,
      posting_time = "09:00",
      tone,
      social_account_id,
      auto_save = true,
    } = body;

    if (!brief || brief.trim().length < 5) {
      return NextResponse.json(
        { error: "A brief describing your campaign, product, or theme is required." },
        { status: 400 }
      );
    }


    // High-Security Quota Guard: Campaign generation is strictly for Pro users
    const { resolveUserWorkspaceId, getWorkspaceEntitlements } = await import("@/lib/services/subscription");
    const wsId = await resolveUserWorkspaceId(user.id, body.workspace_id);

    if (wsId) {
      const entitlements = await getWorkspaceEntitlements(wsId);
      if (!entitlements.canUseCampaigns) {
        return NextResponse.json(
          {
            error: "The Monthly Campaign Engine is a Pro feature. Upgrade to Pro (₹299/mo) to generate and save campaigns.",
            code: "PRO_REQUIRED",
            plan: entitlements.plan,
          },
          { status: 403 }
        );
      }
    }

    const targetMonth = Number(month) || new Date().getMonth() + 1;
    const targetYear = Number(year) || new Date().getFullYear();

    // 1. Generate full campaign content via AI planner
    const campaign = await generateFullMonthlyCampaign({
      brief,
      website_url,
      target_audience,
      start_date,
      end_date,
      posting_mode,
      custom_days,
      month: targetMonth,
      year: targetYear,
      posting_time,
      tone,
    });

    let savedCampaignRecord: any = null;
    let savedPosts: any[] = [];
    let isSavedToDb = false;

    // 2. Persist to Supabase Database as Drafts
    if (auto_save) {
      try {
        const supabase = await createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          // Resolve Workspace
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

          if (workspaceId) {
            // Resolve Social Account
            let targetAccountId = social_account_id;
            if (!targetAccountId) {
              const { data: defaultAcc } = await supabase
                .from("social_accounts")
                .select("id")
                .eq("status", "active")
                .limit(1)
                .maybeSingle();
              targetAccountId = defaultAcc?.id;
            }

            // Insert Campaign
            const { data: newCampaign, error: campErr } = await supabase
              .from("campaigns")
              .insert({
                workspace_id: workspaceId,
                created_by: user.id,
                social_account_id: targetAccountId || null,
                name: campaign.campaign_name || "Strategic Growth Campaign",
                brief,
                website_url: website_url || null,
                target_audience: target_audience || null,
                tone: tone || null,
                posting_mode,
                custom_days,
                posting_time,
                start_date: start_date || new Date().toISOString().split("T")[0],
                end_date: end_date || new Date().toISOString().split("T")[0],
                status: "draft",
                total_posts: campaign.posts?.length || 0,
              })
              .select()
              .single();

            if (!campErr && newCampaign) {
              savedCampaignRecord = newCampaign;

              // Insert Posts linked to Campaign
              if (campaign.posts && campaign.posts.length > 0) {
                const postRows = campaign.posts.map((p, idx) => {
                  const dateTimeString = `${p.date}T${p.time || posting_time}:00`;
                  const scheduledDate = new Date(dateTimeString);
                  const isoDate = isNaN(scheduledDate.getTime()) ? null : scheduledDate.toISOString();

                  return {
                    workspace_id: workspaceId,
                    social_account_id: targetAccountId || null,
                    author_id: user.id,
                    campaign_id: newCampaign.id,
                    campaign_day_number: idx + 1,
                    campaign_pillar: p.pillar || null,
                    campaign_archetype: p.archetype || null,
                    campaign_hook: p.hook || null,
                    campaign_why_it_works: (p as any).why_it_works || p.lead_strategy || null,
                    campaign_image_prompt: (p as any).suggested_image_prompt || null,
                    title: p.angle_title || p.pillar || `Day ${idx + 1} Post`,
                    content: p.content || "",
                    status: "draft",
                    scheduled_at: isoDate,
                  };
                });

                const { data: createdPosts, error: postsErr } = await supabase
                  .from("posts")
                  .insert(postRows)
                  .select();

                if (!postsErr && createdPosts) {
                  savedPosts = createdPosts;
                  isSavedToDb = true;

                  // Attach any suggested images
                  for (let i = 0; i < campaign.posts.length; i++) {
                    const raw = campaign.posts[i];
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
            } else if (campErr) {
              console.warn("Could not insert into campaigns table (migration may be pending):", campErr.message);
            }
          }
        }
      } catch (dbErr) {
        console.warn("Auto-save to database non-fatal error:", dbErr);
      }
    }

    return NextResponse.json({
      success: true,
      campaign: savedCampaignRecord
        ? {
            ...savedCampaignRecord,
            posts: savedPosts.length > 0 ? savedPosts : campaign.posts,
            strategy_summary: campaign.strategy_summary,
          }
        : campaign,
      isSavedToDb,
      savedCampaignId: savedCampaignRecord?.id || null,
    });
  } catch (err: any) {
    console.error("AI Campaign Generation API error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate monthly campaign" },
      { status: 500 }
    );
  }
}
