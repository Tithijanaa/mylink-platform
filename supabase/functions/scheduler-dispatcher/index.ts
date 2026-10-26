import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const nowIso = new Date().toISOString();

    // Query posts due for publishing
    const { data: posts, error } = await supabase
      .from("posts")
      .select("id, workspace_id, social_account_id, scheduled_at")
      .eq("status", "scheduled")
      .lte("scheduled_at", nowIso)
      .limit(20);

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 400 });
    }

    if (!posts || posts.length === 0) {
      return new Response(JSON.stringify({ message: "No scheduled posts due", count: 0 }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // Trigger publish-worker for each post
    const tasks = posts.map(async (post) => {
      return fetch(`${supabaseUrl}/functions/v1/publish-worker`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${supabaseServiceKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ post_id: post.id }),
      });
    });

    await Promise.allSettled(tasks);

    return new Response(JSON.stringify({ message: `Dispatched ${posts.length} posts for publishing` }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
