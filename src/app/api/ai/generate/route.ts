import { NextRequest, NextResponse } from "next/server";
import { generateAIEnhancements } from "@/lib/ai/post-analyzer";
import { stripMarkdownForLinkedIn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { aiGenerateSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    let {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const authHeader = request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.replace("Bearer ", "").trim();
        const { createAdminClient } = await import("@/lib/supabase/server");
        const admin = createAdminClient();
        const { data: jwtUser } = await admin.auth.getUser(token);
        if (jwtUser?.user) {
          user = jwtUser.user;
        }
      }
    }

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }


    const body = await request.json();
    const parseResult = aiGenerateSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: "Validation error",
          details: parseResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Reviewer API Guard: Completely protect Gemini API quota
    const { getReviewerStatus } = await import("@/lib/services/reviewer");
    const rev = await getReviewerStatus(user.id);
    if (rev.isReviewer) {
      const showcasePost =
        `🚀 [Reviewer Demo Showcase]\n\n` +
        `How we grew our creator SaaS to 10,000 active users in 90 days:\n\n` +
        `1. Focused exclusively on LinkedIn creator workflow automation.\n` +
        `2. Built instant AI post formatting with native preview.\n` +
        `3. Structured a transparent ₹299/mo Pro pricing tier with Razorpay.\n\n` +
        `Notice: Live Gemini API calls are sandboxed in reviewer test mode to preserve live API quotas. Real live generations are available on creator accounts.`;

      return NextResponse.json({
        output: showcasePost,
        variations: [
          "Alternative Hook: The exact 3 decisions behind our 90-day creator SaaS launch...",
          "Alternative Hook: Why pricing transparency at ₹299/month beats confusing tiers...",
        ],
        word_count: showcasePost.split(/\s+/).filter(Boolean).length,
        tips: [
          "Showcase Mode Active: Demonstrating AI format structure.",
          "Live Gemini AI tokens are protected in reviewer mode.",
        ],
        isDemo: true,
      });
    }

    let { prompt, type, format, tone, workspace_id } = parseResult.data;


    // Resolve workspace
    const { resolveUserWorkspaceId, getWorkspaceEntitlements } = await import("@/lib/services/subscription");
    const wsId = await resolveUserWorkspaceId(user.id, workspace_id);

    if (wsId) {
      const entitlements = await getWorkspaceEntitlements(wsId);
      if (!entitlements.canGenerateAI) {
        return NextResponse.json(
          {
            error: "You have used all 10 free AI generations. Upgrade to Pro for unlimited AI post writing.",
            code: "CREDITS_EXHAUSTED",
            limit: entitlements.aiCreditsLimit,
            used: entitlements.aiCreditsUsed,
            plan: entitlements.plan,
          },
          { status: 403 }
        );
      }
    }

    const aiRes = await generateAIEnhancements({
      prompt,
      format,
      tone,
      type,
    });

    let output = aiRes?.text || "";
    const variations = aiRes?.variations || [];
    const wordCount = aiRes?.word_count || output.split(/\s+/).filter(Boolean).length;
    const tips = aiRes?.tips || [];

    // Clean any markdown formatting from output
    output = stripMarkdownForLinkedIn(output);

    // Save generation log to database ledger using admin client to ensure reliable record
    let updatedCredits = null;
    let savedDraftPost = null;

    if (wsId) {
      const { createAdminClient } = await import("@/lib/supabase/server");
      const admin = createAdminClient();

      // 1. Log to ai_generations
      const { error: genErr } = await admin.from("ai_generations").insert({
        workspace_id: wsId,
        user_id: user.id,
        type: type === "variations" ? "generate" : type,
        input: prompt,
        output: output,
        model: "gemini-2.5-flash",
      });

      if (genErr) {
        console.error("Error logging ai_generation:", genErr.message);
      }

      // 2. Automatically save as draft post in posts table so it appears in history & queue
      try {
        const { data: socialAcc } = await admin
          .from("social_accounts")
          .select("id")
          .eq("workspace_id", wsId)
          .limit(1)
          .maybeSingle();

        const title = prompt.length > 70 ? prompt.slice(0, 67).trim() + "..." : prompt.trim();
        const { data: draft, error: draftErr } = await admin
          .from("posts")
          .insert({
            workspace_id: wsId,
            author_id: user.id,
            social_account_id: socialAcc?.id || null,
            title: title || "AI Generated Post",
            content: output,
            status: "draft",
          })
          .select("id, status, created_at")
          .maybeSingle();

        if (draft) {
          savedDraftPost = draft;
        } else if (draftErr) {
          console.warn("Could not auto-save post draft:", draftErr.message);
        }
      } catch (saveDraftErr) {
        console.warn("Auto draft save error:", saveDraftErr);
      }

      // Fetch freshly updated credits
      const freshEntitlements = await getWorkspaceEntitlements(wsId);
      updatedCredits = {
        plan: freshEntitlements.plan,
        creditsRemaining: freshEntitlements.creditsRemaining,
        aiCreditsUsed: freshEntitlements.aiCreditsUsed,
        aiCreditsLimit: freshEntitlements.aiCreditsLimit,
        canGenerateAI: freshEntitlements.canGenerateAI,
      };
    }

    return NextResponse.json({
      result: output,
      word_count: wordCount,
      tips: tips,
      variations: variations,
      workspace_id: wsId,
      credits: updatedCredits,
      draft: savedDraftPost,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to generate AI content";
    console.error("AI Generation API error:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
