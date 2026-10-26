import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { publishPostById } from "@/lib/services/publisher";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { post_id } = await request.json();
    if (!post_id || typeof post_id !== "string") {
      return NextResponse.json({ error: "post_id is required" }, { status: 400 });
    }

    const result = await publishPostById(supabase, post_id);

    return NextResponse.json({
      success: true,
      post_id: result.postId,
      provider_post_id: result.providerPostId,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Publication error";
    console.error("Publish action error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
