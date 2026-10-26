import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { profile_url, account_id } = await request.json();

    if (!profile_url || typeof profile_url !== "string") {
      return NextResponse.json(
        { error: "LinkedIn Profile URL or username is required" },
        { status: 400 }
      );
    }

    // Normalize and validate target URL against SSRF
    let targetUrl = profile_url.trim();
    if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
      if (targetUrl.includes("linkedin.com/")) {
        targetUrl = `https://${targetUrl}`;
      } else {
        const cleanHandle = targetUrl.replace(/^@/, "").replace(/[^a-zA-Z0-9_-]/g, "");
        if (!cleanHandle) {
          return NextResponse.json({ error: "Invalid username format" }, { status: 400 });
        }
        targetUrl = `https://www.linkedin.com/in/${cleanHandle}`;
      }
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      return NextResponse.json({ error: "Invalid URL provided" }, { status: 400 });
    }

    const host = parsedUrl.hostname.toLowerCase();
    const isLinkedInHost = host === "linkedin.com" || host.endsWith(".linkedin.com");
    if (!isLinkedInHost || parsedUrl.protocol !== "https:") {
      return NextResponse.json(
        { error: "Security restriction: Only https://*.linkedin.com URLs are allowed." },
        { status: 400 }
      );
    }

    // Verify account ownership if account_id is provided
    if (account_id) {
      const { data: memberAccounts } = await supabase
        .from("social_accounts")
        .select("id, workspace_id")
        .eq("id", account_id)
        .maybeSingle();

      if (!memberAccounts) {
        return NextResponse.json({ error: "Account not found or access denied" }, { status: 404 });
      }
    }

    // Fetch the public LinkedIn profile page
    const res = await fetch(parsedUrl.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `LinkedIn returned status ${res.status}. Please check the profile URL.` },
        { status: 400 }
      );
    }

    const html = await res.text();

    // 1. Extract Real Name & Headline from LinkedIn Page
    const ogTitleMatch =
      html.match(/<meta\s+(?:property|name)=["']og:title["']\s+content=["']([^"']+)["']/i) ||
      html.match(/content=["']([^"']+)["']\s+(?:property|name)=["']og:title["']/i);
    const titleTagMatch = html.match(/<title>([^<]+)<\/title>/i);
    const rawTitle = ogTitleMatch ? ogTitleMatch[1] : (titleTagMatch ? titleTagMatch[1] : "");

    let extractedName = "";
    let extractedHeadline = "";

    if (rawTitle) {
      const cleanTitle = rawTitle.replace(/\|?\s*LinkedIn\s*$/i, "").trim();
      const parts = cleanTitle.split(/\s*[-–—]\s*/);
      if (parts[0] && !parts[0].toLowerCase().includes("linkedin")) {
        extractedName = parts[0].trim();
      }
      if (parts.length > 1) {
        extractedHeadline = parts.slice(1).join(" - ").trim();
      }
    }

    if (!extractedHeadline) {
      const ogDescMatch =
        html.match(/<meta\s+(?:property|name)=["']og:description["']\s+content=["']([^"']+)["']/i) ||
        html.match(/content=["']([^"']+)["']\s+(?:property|name)=["']og:description["']/i);
      if (ogDescMatch) {
        const desc = ogDescMatch[1].trim();
        if (!desc.startsWith("View ") && !desc.includes("professional community of")) {
          extractedHeadline = desc;
        }
      }
    }

    // 2. Extract Open Graph image tag from LinkedIn
    const ogImageMatch =
      html.match(/<meta\s+(?:property|name)=["']og:image["']\s+content=["']([^"']+)["']/i) ||
      html.match(/content=["']([^"']+)["']\s+(?:property|name)=["']og:image["']/i);

    let photoUrl = ogImageMatch ? ogImageMatch[1].replace(/&amp;/g, "&") : null;

    if (!photoUrl || photoUrl.includes("static.licdn.com/sc/h/")) {
      // If default avatar or ghost image was returned, check for profile-displayphoto stream
      const streamMatch = html.match(/(https:\/\/media\.licdn\.com\/dms\/image\/[^"'\s<>]+)/i);
      if (streamMatch) {
        photoUrl = streamMatch[1].replace(/&amp;/g, "&");
      }
    }

    // Upgrade resolution to 800x800 if shrink is present
    if (photoUrl && photoUrl.includes("shrink_")) {
      photoUrl = photoUrl.replace(/shrink_\d+_\d+/, "shrink_800_800");
    }

    // Update social_accounts with real name, headline, and photo
    if (account_id) {
      const updateData: Record<string, any> = {
        updated_at: new Date().toISOString(),
      };
      if (photoUrl) updateData.avatar_url = photoUrl;
      if (extractedName) updateData.name = extractedName;
      if (extractedHeadline) updateData.headline = extractedHeadline;

      const vanityMatch = targetUrl.match(/linkedin\.com\/in\/([^/?#]+)/i);
      if (vanityMatch) {
        updateData.username = `@${vanityMatch[1]}`;
      }

      await supabase
        .from("social_accounts")
        .update(updateData)
        .eq("id", account_id);
    }

    return NextResponse.json({
      success: true,
      photo_url: photoUrl,
      name: extractedName || undefined,
      headline: extractedHeadline || undefined,
    });
  } catch (err: any) {
    console.error("Fetch LinkedIn profile error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch LinkedIn profile picture" },
      { status: 500 }
    );
  }
}
