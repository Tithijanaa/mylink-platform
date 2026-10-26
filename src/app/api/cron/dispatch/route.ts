import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { publishPostById } from "@/lib/services/publisher";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json({ error: "Unauthorized cron trigger" }, { status: 401 });
      }
    }

    let supabase;
    try {
      supabase = createAdminClient();
    } catch {
      supabase = await createClient();
    }
    const nowIso = new Date().toISOString();

    // Fetch due scheduled posts
    const { data: duePosts, error } = await supabase
      .from("posts")
      .select("id, status, scheduled_at")
      .eq("status", "scheduled")
      .lte("scheduled_at", nowIso)
      .limit(10);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (!duePosts || duePosts.length === 0) {
      return NextResponse.json({ message: "No scheduled posts due at this time", processed: 0 });
    }

    const results = [];

    for (const post of duePosts) {
      try {
        const pubResult = await publishPostById(supabase, post.id);
        results.push({ id: post.id, status: "published", provider_post_id: pubResult.providerPostId });
      } catch (postErr: unknown) {
        const message = postErr instanceof Error ? postErr.message : "Dispatch publish error";
        console.error(`Failed to publish scheduled post ${post.id}:`, postErr);
        results.push({ id: post.id, status: "failed", error: message });
      }
    }

    return NextResponse.json({
      message: `Processed ${results.length} posts`,
      results,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Scheduler dispatcher error";
    console.error("Scheduler dispatcher error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
