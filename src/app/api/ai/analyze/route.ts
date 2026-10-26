import { NextRequest, NextResponse } from "next/server";
import { analyzePostWithAI } from "@/lib/ai/post-analyzer";
import { createClient } from "@/lib/supabase/server";
import { aiAnalyzeSchema } from "@/lib/validation/schemas";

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
    const parseResult = aiAnalyzeSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: "Validation error",
          details: parseResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { content } = parseResult.data;
    const analysis = await analyzePostWithAI(content);

    return NextResponse.json({ analysis });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to analyze post";
    console.error("Post analyze API error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
