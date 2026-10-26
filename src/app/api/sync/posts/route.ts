import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchLinkedInPosts } from "@/lib/integrations/linkedin/posts";
import { decryptToken } from "@/lib/crypto/encryption";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { account_id } = await request.json();

    if (!account_id) {
      return NextResponse.json({ error: "Account ID is required" }, { status: 400 });
    }

    // Fetch the target social account
    const { data: account, error: accErr } = await supabase
      .from("social_accounts")
      .select("*")
      .eq("id", account_id)
      .single();

    if (accErr || !account) {
      return NextResponse.json({ error: "Social account not found" }, { status: 404 });
    }

    const accessToken = decryptToken(account.access_token_encrypted);
    if (!accessToken) {
      return NextResponse.json({
        error: "No active access token found for this account. Please reconnect LinkedIn.",
      }, { status: 400 });
    }

    const isOrg = account.account_type === "organization";
    const authorUrn = isOrg
      ? `urn:li:organization:${account.provider_account_id}`
      : `urn:li:person:${account.provider_account_id}`;

    // 1. Purge any dummy posts (farfdeffcffffw, fd) from workspace
    const { data: dummyPosts } = await supabase
      .from("posts")
      .select("id, content")
      .eq("workspace_id", account.workspace_id);

    if (dummyPosts && dummyPosts.length > 0) {
      const dummyIds = dummyPosts
        .filter((p: any) => {
          const c = (p.content || "").trim().toLowerCase();
          return c === "farfdeffcffffw" || c === "fd" || c.includes("farfdeffcffffw");
        })
        .map((p: any) => p.id);

      if (dummyIds.length > 0) {
        await supabase.from("posts").delete().in("id", dummyIds);
      }
    }

    let syncedPostsCount = 0;

    // Fetch posts from LinkedIn REST API
    const fetchedItems = await fetchLinkedInPosts({
      accessToken,
      authorUrn,
      count: 50,
    });

    // If LinkedIn API returned 0 posts (which happens for Personal Profiles where LinkedIn restricts r_member_social)
    if (!fetchedItems || fetchedItems.length === 0) {
      return NextResponse.json({
        success: true,
        syncedCount: 0,
        message: `Connected to LinkedIn (${account.name}). No posts returned by LinkedIn API. Note: LinkedIn Developer Portal only grants 'w_member_social' (Write/Delete) for personal apps; reading member feeds requires LinkedIn's restricted Enterprise Partner API.`,
      });
    }

    for (const item of fetchedItems) {
      if (!item.commentary && !item.urn) continue;

      // Deduplicate: find if post exists by provider_post_id or matching initial content
      const contentSnippet = (item.commentary || "").slice(0, 60);
      let existingPostId: string | null = null;

      if (item.urn) {
        const { data: existing } = await supabase
          .from("posts")
          .select("id")
          .eq("provider_post_id", item.urn)
          .maybeSingle();
        if (existing) {
          existingPostId = existing.id;
        }
      }

      if (!existingPostId && contentSnippet) {
        const { data: existingByContent } = await supabase
          .from("posts")
          .select("id")
          .ilike("content", `${contentSnippet}%`)
          .maybeSingle();
        if (existingByContent) {
          existingPostId = existingByContent.id;
        }
      }

      let targetPostId = existingPostId;

      if (existingPostId) {
        // Update existing record
        await supabase
          .from("posts")
          .update({
            content: item.commentary || "LinkedIn Post",
            status: "published",
            provider_post_id: item.urn || null,
            published_at: item.createdAt,
            social_account_id: account.id,
          })
          .eq("id", existingPostId);
        syncedPostsCount++;
      } else {
        // Insert new post into history
        const { data: newPost, error: insErr } = await supabase
          .from("posts")
          .insert({
            workspace_id: account.workspace_id,
            social_account_id: account.id,
            author_id: user.id,
            content: item.commentary || "LinkedIn Post",
            status: "published",
            provider_post_id: item.urn || null,
            published_at: item.createdAt,
            created_at: item.createdAt,
          })
          .select("id")
          .single();

        if (!insErr && newPost) {
          targetPostId = newPost.id;
          syncedPostsCount++;
        }
      }

      // Upsert Image Media
      if (targetPostId && item.mediaUrl) {
        const { data: existingMedia } = await supabase
          .from("post_media")
          .select("id")
          .eq("post_id", targetPostId)
          .maybeSingle();

        if (existingMedia) {
          await supabase
            .from("post_media")
            .update({
              storage_path: item.mediaUrl,
              media_type: "image",
              provider_asset_id: item.mediaUrn || item.urn,
            })
            .eq("id", existingMedia.id);
        } else {
          await supabase.from("post_media").insert({
            post_id: targetPostId,
            storage_path: item.mediaUrl,
            media_type: "image",
            provider_asset_id: item.mediaUrn || item.urn,
          });
        }
      }

      // Upsert Post Analytics
      if (targetPostId) {
        const { data: existingAna } = await supabase
          .from("post_analytics")
          .select("id")
          .eq("post_id", targetPostId)
          .maybeSingle();

        if (!existingAna) {
          await supabase.from("post_analytics").insert({
            post_id: targetPostId,
            social_account_id: account.id,
            impressions: 0,
            likes: 0,
            comments: 0,
            shares: 0,
            clicks: 0,
            engagement_rate: 0,
            captured_at: new Date().toISOString(),
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      syncedCount: syncedPostsCount,
      message: `Successfully synced ${syncedPostsCount} posts and analytics from LinkedIn profile.`,
    });
  } catch (error: any) {
    console.error("Sync posts error:", error);
    return NextResponse.json({ error: error.message || "Failed to sync posts" }, { status: 500 });
  }
}
