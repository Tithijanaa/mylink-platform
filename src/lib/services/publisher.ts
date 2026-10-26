import { SupabaseClient } from "@supabase/supabase-js";
import { createLinkedInPost } from "@/lib/integrations/linkedin/posts";
import { initializeMediaUpload, uploadMediaBinary } from "@/lib/integrations/linkedin/media";
import { decryptToken } from "@/lib/crypto/encryption";

export interface PublishResult {
  success: boolean;
  postId: string;
  providerPostId?: string;
  error?: string;
}

/**
 * Canonical publishing service for LinkedIn posts.
 * Shared by instant publishing (/api/publish) and scheduled background dispatchers (/api/cron/dispatch).
 * Guarantees atomic state transitions and concurrency control to prevent duplicate publications.
 */
export async function publishPostById(
  supabase: SupabaseClient,
  postId: string
): Promise<PublishResult> {
  // 1. Fetch Post with Social Account and Media
  const { data: post, error: postErr } = await supabase
    .from("posts")
    .select(`
      *,
      social_account:social_accounts(id, name, provider_account_id, account_type, access_token_encrypted),
      media:post_media(*)
    `)
    .eq("id", postId)
    .maybeSingle();

  if (postErr || !post) {
    throw new Error(`Post not found: ${postErr?.message || postId}`);
  }

  // Idempotency check: if post is already published, return immediately without calling LinkedIn
  if (post.status === "published" || post.provider_post_id) {
    return {
      success: true,
      postId: post.id,
      providerPostId: post.provider_post_id,
    };
  }

  const account = Array.isArray(post.social_account)
    ? post.social_account[0]
    : post.social_account;

  if (!account) {
    throw new Error("No target social account attached to this post");
  }

  const accessToken = decryptToken(account.access_token_encrypted);
  if (!accessToken) {
    throw new Error("LinkedIn account authentication token is missing. Please reconnect.");
  }

  // 2. Atomic state transition: claim "publishing" lock
  // Only transitions if status is currently draft, scheduled, or failed
  const nowIso = new Date().toISOString();
  const { data: claimed, error: claimErr } = await supabase
    .from("posts")
    .update({
      status: "publishing",
      updated_at: nowIso,
    })
    .eq("id", postId)
    .in("status", ["draft", "scheduled", "failed"])
    .select("id, status")
    .maybeSingle();

  if (claimErr || !claimed) {
    // Lock could not be claimed: inspect latest state to provide exact reason
    const { data: current } = await supabase
      .from("posts")
      .select("id, status, provider_post_id, updated_at")
      .eq("id", postId)
      .maybeSingle();

    if (current?.status === "published" || current?.provider_post_id) {
      return {
        success: true,
        postId: current.id,
        providerPostId: current.provider_post_id,
      };
    }

    if (current?.status === "publishing") {
      throw new Error(
        `Post ${postId} is currently being published by another request. Concurrent publication prevented.`
      );
    }

    throw new Error(
      `Cannot publish post ${postId}: current status is '${current?.status || "unknown"}'`
    );
  }

  // 3. Determine Author URN
  const authorUrn =
    account.account_type === "organization"
      ? `urn:li:organization:${account.provider_account_id}`
      : `urn:li:person:${account.provider_account_id}`;

  const mediaAssetUrns: string[] = [];

  // 4. Upload Media Attachments to LinkedIn if present
  if (post.media && post.media.length > 0) {
    for (const m of post.media) {
      try {
        const { data: fileData, error: downloadErr } = await supabase.storage
          .from("media")
          .download(m.storage_path);

        if (downloadErr || !fileData) {
          throw new Error(`Failed to download media from storage: ${downloadErr?.message}`);
        }

        const arrayBuffer = await fileData.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const { uploadUrl, assetUrn } = await initializeMediaUpload(
          accessToken,
          authorUrn,
          m.media_type || "image"
        );

        await uploadMediaBinary(uploadUrl, buffer, m.mime_type || "image/jpeg");
        mediaAssetUrns.push(assetUrn);

        await supabase
          .from("post_media")
          .update({ provider_asset_id: assetUrn })
          .eq("id", m.id);
      } catch (mediaErr: unknown) {
        const msg = mediaErr instanceof Error ? mediaErr.message : "Media upload error";
        console.error("Media upload error:", mediaErr);
        await supabase
          .from("posts")
          .update({
            status: "failed",
            error_message: `Media upload failed: ${msg}`,
            updated_at: new Date().toISOString(),
          })
          .eq("id", post.id);
        throw new Error(`Media upload failed: ${msg}`);
      }
    }
  }

  // 5. Create the LinkedIn Post
  let publishResult;
  try {
    publishResult = await createLinkedInPost({
      accessToken,
      authorUrn,
      commentary: post.content,
      mediaAssetUrns,
      mediaType: post.media?.[0]?.media_type,
    });
  } catch (pubErr: unknown) {
    const errorMsg = pubErr instanceof Error ? pubErr.message : "Publication error";
    console.error("LinkedIn publish error:", pubErr);
    const isRevoked =
      errorMsg.includes("REVOKED_ACCESS_TOKEN") || errorMsg.includes("401");

    if (isRevoked && account.id) {
      await supabase
        .from("social_accounts")
        .update({ status: "revoked" })
        .eq("id", account.id);
    }

    await supabase
      .from("posts")
      .update({
        status: "failed",
        error_message: isRevoked
          ? `LinkedIn authorization for ${account?.name || "this account"} has expired or was revoked. Please reconnect the account in Social Accounts.`
          : errorMsg,
        updated_at: new Date().toISOString(),
      })
      .eq("id", post.id);

    throw new Error(errorMsg);
  }

  // 6. Update Post Record to Published
  await supabase
    .from("posts")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
      provider_post_id: publishResult.id,
      error_message: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", post.id);

  // 7. Update Schedule status if post was scheduled
  await supabase
    .from("post_schedules")
    .update({ status: "published" })
    .eq("post_id", post.id);

  // 8. Initialize Post Analytics Row
  await supabase.from("post_analytics").upsert({
    post_id: post.id,
    social_account_id: account.id,
    impressions: 0,
    likes: 0,
    comments: 0,
    shares: 0,
    clicks: 0,
    engagement_rate: 0.0,
    captured_at: new Date().toISOString(),
  });

  return {
    success: true,
    postId: post.id,
    providerPostId: publishResult.id,
  };
}
