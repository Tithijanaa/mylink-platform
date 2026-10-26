import { createAdminClient } from "@/lib/supabase/server";

export interface ReviewerAccount {
  id: string;
  email: string;
  reviewerName: string;
  isActive: boolean;
  demoWorkspaceId?: string | null;
  notes?: string | null;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface ReviewerStatusResult {
  isReviewer: boolean;
  isActive: boolean;
  reviewerName: string;
  demoWorkspaceId?: string | null;
}

/**
 * Check if a given user is a registered Razorpay compliance reviewer and whether their access is active.
 * Uses admin client to bypass RLS and perform authoritative security checks.
 */
export async function getReviewerStatus(userId: string): Promise<ReviewerStatusResult> {
  if (!userId) {
    return { isReviewer: false, isActive: false, reviewerName: "" };
  }

  const admin = createAdminClient();

  try {
    // 1. Query reviewer_accounts table first
    const { data: reviewerRow, error: tableErr } = await admin
      .from("reviewer_accounts")
      .select("id, email, reviewer_name, is_active, demo_workspace_id")
      .eq("id", userId)
      .maybeSingle();

    if (!tableErr && reviewerRow) {
      return {
        isReviewer: true,
        isActive: Boolean(reviewerRow.is_active),
        reviewerName: reviewerRow.reviewer_name || "Razorpay Compliance Reviewer",
        demoWorkspaceId: reviewerRow.demo_workspace_id || null,
      };
    }

    // 2. Fallback to Supabase Auth user metadata
    const { data: authUser, error: authErr } = await admin.auth.admin.getUserById(userId);
    if (!authErr && authUser?.user) {
      const u = authUser.user;
      const isReviewerMeta =
        u.app_metadata?.is_reviewer === true ||
        u.user_metadata?.is_reviewer === true ||
        u.email?.includes("reviewer") ||
        u.email?.includes("compliance");

      if (isReviewerMeta) {
        const isActive = u.app_metadata?.is_active !== false && u.user_metadata?.is_active !== false;
        return {
          isReviewer: true,
          isActive,
          reviewerName: u.user_metadata?.name || u.user_metadata?.reviewer_name || "Razorpay Compliance Reviewer",
          demoWorkspaceId: u.user_metadata?.demo_workspace_id || null,
        };
      }
    }

    return { isReviewer: false, isActive: false, reviewerName: "" };
  } catch (err) {
    console.error("Error checking reviewer status:", err);
    return { isReviewer: false, isActive: false, reviewerName: "" };
  }
}

/**
 * Record last login timestamp for audit compliance
 */
export async function recordReviewerLogin(userId: string): Promise<void> {
  try {
    const admin = createAdminClient();
    const now = new Date().toISOString();

    await admin
      .from("reviewer_accounts")
      .update({ last_login_at: now })
      .eq("id", userId);
  } catch (err) {
    // Non-blocking logging
    console.warn("Could not update last_login_at for reviewer:", err);
  }
}
