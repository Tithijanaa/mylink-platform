import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getReviewerStatus, recordReviewerLogin } from "@/lib/services/reviewer";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const reviewerStatus = await getReviewerStatus(user.id);

    if (reviewerStatus.isReviewer) {
      if (reviewerStatus.isActive) {
        await recordReviewerLogin(user.id);
      }
      return NextResponse.json({
        authenticated: true,
        isReviewer: true,
        isActive: reviewerStatus.isActive,
        reviewerName: reviewerStatus.reviewerName,
        demoWorkspaceId: reviewerStatus.demoWorkspaceId,
      });
    }

    // Normal non-reviewer user
    return NextResponse.json({
      authenticated: true,
      isReviewer: false,
      isActive: true,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to check reviewer status" },
      { status: 500 }
    );
  }
}
