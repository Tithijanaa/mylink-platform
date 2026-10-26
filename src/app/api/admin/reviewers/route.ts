import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  listReviewerAccounts,
  createReviewerAccount,
  setReviewerActiveStatus,
  resetReviewerPassword,
} from "@/lib/services/reviewer-admin";

/**
 * Verify whether the caller is authorized as an Admin:
 * 1. Matching x-admin-secret header (with service role key), OR
 * 2. Authenticated user who is an owner of the system.
 */
async function authorizeAdmin(request: NextRequest): Promise<boolean> {
  const adminSecret = request.headers.get("x-admin-secret");
  if (adminSecret && adminSecret === process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return true;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return false;

    // Check if user is known admin/owner
    if (
      user.email === "nexus.appdevloper@gmail.com" ||
      user.email === "sangamesh.sylonow@gmail.com"
    ) {
      return true;
    }

    // Check if user is workspace owner
    const { data: member } = await supabase
      .from("workspace_members")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "owner")
      .limit(1)
      .maybeSingle();

    return Boolean(member);
  } catch (err) {
    console.error("Admin authorization check error:", err);
    return false;
  }
}

/**
 * GET /api/admin/reviewers
 * List all reviewer accounts and current statuses
 */
export async function GET(request: NextRequest) {
  const isAuthorized = await authorizeAdmin(request);
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const reviewers = await listReviewerAccounts();
    return NextResponse.json({ success: true, reviewers });
  } catch (err: any) {
    console.error("Failed to list reviewers:", err);
    return NextResponse.json(
      { error: err.message || "Failed to list reviewers" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/reviewers
 * Create a new reviewer account securely
 */
export async function POST(request: NextRequest) {
  const isAuthorized = await authorizeAdmin(request);
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { email, password, reviewerName, notes } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 }
      );
    }

    const result = await createReviewerAccount({
      email,
      password,
      reviewerName: reviewerName || "Razorpay Compliance Reviewer",
      notes: notes || "Provisioned via Admin API for Razorpay verification",
    });

    return NextResponse.json({
      success: true,
      message: "Reviewer account provisioned successfully",
      reviewer: {
        id: result.id,
        email: result.email,
        demoWorkspaceId: result.demoWorkspaceId,
      },
    });
  } catch (err: any) {
    console.error("Failed to create reviewer account:", err);
    return NextResponse.json(
      { error: err.message || "Failed to create reviewer account" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/admin/reviewers
 * Activate, deactivate, or reset password for a reviewer
 */
export async function PATCH(request: NextRequest) {
  const isAuthorized = await authorizeAdmin(request);
  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { id, action, isActive, newPassword } = body;

    if (!id) {
      return NextResponse.json({ error: "Reviewer ID is required" }, { status: 400 });
    }

    if (action === "toggle_active" || typeof isActive === "boolean") {
      await setReviewerActiveStatus(id, isActive);
      return NextResponse.json({
        success: true,
        message: `Reviewer account ${isActive ? "activated" : "deactivated"} successfully`,
      });
    }

    if (action === "reset_password" || newPassword) {
      if (!newPassword || newPassword.length < 8) {
        return NextResponse.json(
          { error: "New password must be at least 8 characters" },
          { status: 400 }
        );
      }
      await resetReviewerPassword(id, newPassword);
      return NextResponse.json({
        success: true,
        message: "Reviewer password updated successfully",
      });
    }

    return NextResponse.json({ error: "Invalid action specified" }, { status: 400 });
  } catch (err: any) {
    console.error("Failed to update reviewer:", err);
    return NextResponse.json(
      { error: err.message || "Failed to update reviewer" },
      { status: 500 }
    );
  }
}
