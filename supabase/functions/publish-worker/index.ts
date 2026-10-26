import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    const { post_id } = await req.json();
    if (!post_id) {
      return new Response(JSON.stringify({ error: "post_id is required" }), { status: 400 });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch post details
    const { data: post, error } = await supabase
      .from("posts")
      .select("*, social_account:social_accounts(*), media:post_media(*)")
      .eq("id", post_id)
      .single();

    if (error || !post) {
      return new Response(JSON.stringify({ error: "Post not found" }), { status: 404 });
    }

    if (!post.social_account) {
      await supabase.from("posts").update({ status: "failed", error_message: "No social account attached" }).eq("id", post.id);
      return new Response(JSON.stringify({ error: "No social account attached" }), { status: 400 });
    }

    const account = post.social_account;
    const accessToken = account.access_token_encrypted;
    const authorUrn =
      account.account_type === "organization"
        ? `urn:li:organization:${account.provider_account_id}`
        : `urn:li:person:${account.provider_account_id}`;

    // Publish to LinkedIn
    const publishPayload: Record<string, any> = {
      author: authorUrn,
      commentary: post.content,
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [] },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    };

    const liRes = await fetch("https://api.linkedin.com/rest/posts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "LinkedIn-Version": "202604",
        "X-Restli-Protocol-Version": "2.0.0",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(publishPayload),
    });

    if (!liRes.ok) {
      const errText = await liRes.text();
      await supabase.from("posts").update({ status: "failed", error_message: errText }).eq("id", post.id);
      return new Response(JSON.stringify({ error: errText }), { status: 500 });
    }

    const providerPostId = liRes.headers.get("x-restli-id") || "urn:li:share:published";

    // Mark post published
    await supabase.from("posts").update({
      status: "published",
      published_at: new Date().toISOString(),
      provider_post_id: providerPostId,
      error_message: null,
    }).eq("id", post.id);

    return new Response(JSON.stringify({ success: true, provider_post_id: providerPostId }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
