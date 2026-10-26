"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Target,
  Sparkles,
  Globe,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Edit2,
  Copy,
  Check,
  Send,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
  Filter,
  Users2,
  CalendarDays,
  Briefcase,
  Zap,
  Trash2,
  Plus,
  ArrowLeft,
  Upload,
  Layers,
  BarChart3,
  CheckCheck,
  X,
  FileCheck,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { Campaign, Post, SocialAccount } from "@/types";
import {
  GeneratedCampaign,
  CampaignPostDraft,
  calculateDateRangeDays,
} from "@/lib/campaigns/date-math";
import { ScrapedWebsiteContext } from "@/lib/ai/website-scraper";
import { convertImageFileToWebP, WebPConversionResult } from "@/lib/media/webp-converter";
import { cn } from "@/lib/utils";
import { UpgradeToProModal } from "@/components/billing/upgrade-modal";

const PILLAR_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Authority: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  Contrarian: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  Story: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  Conversion: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
};

const ARCHETYPE_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  "Mistake Teardown": { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" },
  "Actionable Playbook": { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  "Case Study & Results": { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  "Contrarian Debate": { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  "Lead Magnet & Offer": { bg: "bg-cyan-50", text: "text-cyan-700", border: "border-cyan-200" },
};

function formatDateForInput(d: Date): string {
  const year = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

export default function CampaignsPage() {
  const router = useRouter();
  const supabase = createClient();

  // Navigation View State: "hub" (list of saved campaigns) | "editor" (active campaign) | "generator"
  const [viewMode, setViewMode] = useState<"hub" | "editor" | "generator">("hub");

  // Billing Entitlement State
  const [billingPlan, setBillingPlan] = useState<"free" | "pro">("free");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Saved Campaigns List
  const [campaignsList, setCampaignsList] = useState<Campaign[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);
  const [migrationRequired, setMigrationRequired] = useState(false);

  // Active / Selected Campaign
  const [activeCampaign, setActiveCampaign] = useState<Campaign | null>(null);
  const [loadingActiveCampaign, setLoadingActiveCampaign] = useState(false);

  // Connected LinkedIn Accounts State
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  // Campaign Generator Form State
  const [brief, setBrief] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [targetAudience, setTargetAudience] = useState("Founders, Engineers, and Tech Leaders");
  const [tone, setTone] = useState("Insightful, bold, and authoritative");
  const [postingTime, setPostingTime] = useState("09:00");

  // Dynamic Date Range State
  const defaultStart = useMemo(() => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    return formatDateForInput(t);
  }, []);

  const defaultEnd = useMemo(() => {
    const t = new Date();
    t.setDate(t.getDate() + 31);
    return formatDateForInput(t);
  }, []);

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [postingMode, setPostingMode] = useState<"weekdays" | "everyday" | "custom">("weekdays");
  const [customDays, setCustomDays] = useState<number[]>([1, 2, 3, 4, 5]); // Mon to Fri

  // Website Scrape Preview State
  const [inspectingUrl, setInspectingUrl] = useState(false);
  const [scrapedPreview, setScrapedPreview] = useState<ScrapedWebsiteContext | null>(null);

  // Generation & Status State
  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter & View State for Posts in Active Campaign
  const [selectedPillar, setSelectedPillar] = useState<string>("All");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("all");
  const [expandedPostIds, setExpandedPostIds] = useState<Set<string>>(new Set());

  // Edit Modal State
  const [editingPost, setEditingPost] = useState<any | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editHook, setEditHook] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirm Modal State
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [deletingCampaignId, setDeletingCampaignId] = useState<string | null>(null);
  const [actionInProgress, setActionInProgress] = useState(false);

  // Scheduling State
  const [scheduling, setScheduling] = useState(false);
  const [scheduledSuccess, setScheduledSuccess] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // WebP Upload state: post id currently converting/uploading
  const [uploadingImagePostId, setUploadingImagePostId] = useState<string | null>(null);
  const [uploadStats, setUploadStats] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [targetPostForUpload, setTargetPostForUpload] = useState<string | null>(null);

  // 1. Fetch connected accounts
  useEffect(() => {
    async function fetchAccounts() {
      try {
        setLoadingAccounts(true);
        const { data: member } = await supabase.from("workspace_members").select("workspace_id");
        const wsIds = member?.map((m: any) => m.workspace_id) || [];
        let fetchedAccounts: SocialAccount[] = [];

        const SAFE_FIELDS = "id, workspace_id, provider, account_type, provider_account_id, name, username, avatar_url, headline, status, scopes, expires_at, created_at, updated_at";

        if (wsIds.length > 0) {
          const { data: accs } = await supabase
            .from("social_accounts")
            .select(SAFE_FIELDS)
            .in("workspace_id", wsIds);
          if (accs) fetchedAccounts = accs as any;
        }

        // Fetch billing entitlement
        try {
          const bRes = await fetch("/api/billing/status");
          if (bRes.ok) {
            const bData = await bRes.json();
            if (bData?.plan) setBillingPlan(bData.plan);
          }
        } catch (e) {
          console.warn("Could not load billing status in campaigns:", e);
        }

        if (fetchedAccounts.length === 0) {
          const { data: allAccs } = await supabase.from("social_accounts").select(SAFE_FIELDS);
          if (allAccs) fetchedAccounts = allAccs as any;
        }

        setAccounts(fetchedAccounts);
        if (fetchedAccounts.length > 0) {
          const active = fetchedAccounts.find((a) => a.status === "active") || fetchedAccounts[0];
          setSelectedAccountId(active.id);
        }
      } catch (err) {
        console.error("Failed to load accounts:", err);
      } finally {
        setLoadingAccounts(false);
      }
    }
    fetchAccounts();
  }, [supabase]);

  // 2. Fetch saved campaigns list
  const fetchCampaigns = async () => {
    try {
      setLoadingCampaigns(true);
      const res = await fetch("/api/campaigns");
      const data = await res.json();
      if (data.migrationRequired) {
        setMigrationRequired(true);
      }
      if (data.campaigns) {
        setCampaignsList(data.campaigns);
        // If there are campaigns and viewMode is "hub", stay in hub. If no campaigns, switch to generator
        if (data.campaigns.length === 0 && viewMode === "hub") {
          setViewMode("generator");
        }
      }
    } catch (err) {
      console.error("Failed to load campaigns:", err);
    } finally {
      setLoadingCampaigns(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  // 3. Load full single campaign details
  const loadCampaignDetails = async (campaignId: string) => {
    try {
      setLoadingActiveCampaign(true);
      setError(null);
      const res = await fetch(`/api/campaigns/${campaignId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load campaign");

      setActiveCampaign(data.campaign);
      setViewMode("editor");
      // Expand first 3 posts
      const initialExpanded = new Set<string>();
      (data.campaign.posts || []).slice(0, 3).forEach((p: any) => initialExpanded.add(p.id));
      setExpandedPostIds(initialExpanded);
    } catch (err: any) {
      setError(err.message || "Failed to open campaign");
    } finally {
      setLoadingActiveCampaign(false);
    }
  };

  // Inspect Website Intelligence
  const handleInspectUrl = async () => {
    if (!websiteUrl || !websiteUrl.trim()) return;
    setInspectingUrl(true);
    setError(null);
    try {
      const res = await fetch(`/api/ai/campaign?url=${encodeURIComponent(websiteUrl.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to scrape website");
      setScrapedPreview(data.site);
      if (data.site?.description && !brief) {
        setBrief(`Campaign for ${data.site.title || "our brand"}: ${data.site.description}`);
      }
    } catch (err: any) {
      setError(`Could not inspect website: ${err.message}. You can continue by typing your brief.`);
    } finally {
      setInspectingUrl(false);
    }
  };

  // Range calculation preview
  const rangeCalculation = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (isNaN(s.getTime()) || isNaN(e.getTime()) || e < s) {
      return { days: [], stats: { totalDays: 0, weekdayCount: 0, weekendCount: 0, scheduleCount: 0 } };
    }
    return calculateDateRangeDays(startDate, endDate, postingMode, customDays);
  }, [startDate, endDate, postingMode, customDays]);

  // 4. Generate campaign with AI and Auto-Save to Database
  const handleGenerateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();

    // High-Security Quota Guard: Free users cannot burn expensive multi-post campaign generation
    if (billingPlan === "free") {
      setShowUpgradeModal(true);
      return;
    }

    if (!brief || brief.trim().length < 5) {
      setError("Please provide a brief describing your campaign topic, product, or theme.");
      return;
    }

    if (rangeCalculation.stats.scheduleCount === 0) {
      setError("Your selected date range has 0 posting days. Please select valid dates or posting days.");
      return;
    }

    setGenerating(true);
    setError(null);
    setScheduledSuccess(null);

    setGenerationStep("Analyzing campaign brief & website intelligence...");
    const t1 = setTimeout(() => {
      setGenerationStep("Scraping website features, FAQs, and brand images...");
    }, 2000);
    const t2 = setTimeout(() => {
      setGenerationStep("Synthesizing Pillars (Authority, Contrarian, Story, Conversion)...");
    }, 6000);
    const t3 = setTimeout(() => {
      setGenerationStep("Crafting viral hooks & mobile whitespace copy...");
    }, 12000);
    const t4 = setTimeout(() => {
      setGenerationStep("Saving campaign and posts to Supabase database drafts...");
    }, 18000);

    try {
      const res = await fetch("/api/ai/campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief,
          website_url: websiteUrl,
          target_audience: targetAudience,
          start_date: startDate,
          end_date: endDate,
          posting_mode: postingMode,
          custom_days: customDays,
          posting_time: postingTime,
          tone,
          social_account_id: selectedAccountId || undefined,
          auto_save: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate campaign");
      }

      const generatedCampaign = data.campaign;
      setActiveCampaign(generatedCampaign);
      setViewMode("editor");

      // Expand first 3 posts
      const initialExpanded = new Set<string>();
      (generatedCampaign.posts || []).slice(0, 3).forEach((p: any) => initialExpanded.add(p.id));
      setExpandedPostIds(initialExpanded);

      // Refresh campaigns list in background
      fetchCampaigns();

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });

      setToastMessage("Campaign generated & auto-saved as draft in database!");
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err: any) {
      setError(err.message || "Failed to generate campaign");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      setGenerating(false);
      setGenerationStep("");
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedPostIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // 5. Open Edit Modal for a single post
  const openEditModal = (p: any) => {
    setEditingPost(p);
    setEditTitle(p.title || p.campaign_pillar || "Campaign Post");
    setEditContent(p.content || "");
    setEditHook(p.campaign_hook || p.hook || "");

    const scheduledDateObj = p.scheduled_at ? new Date(p.scheduled_at) : new Date();
    setEditDate(formatDateForInput(scheduledDateObj));
    const hours = String(scheduledDateObj.getHours()).padStart(2, "0");
    const minutes = String(scheduledDateObj.getMinutes()).padStart(2, "0");
    setEditTime(`${hours}:${minutes}`);
  };

  // 6. Save Edit for a single post to Database
  const handleSavePostEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !activeCampaign) return;

    setSavingEdit(true);
    try {
      const dateTimeString = `${editDate}T${editTime || "09:00"}:00`;
      const scheduledDate = new Date(dateTimeString);
      const isoDate = isNaN(scheduledDate.getTime()) ? null : scheduledDate.toISOString();

      if (activeCampaign.id) {
        // Persist to backend
        const res = await fetch(`/api/campaigns/${activeCampaign.id}/posts/${editingPost.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: editTitle,
            hook: editHook,
            content: editContent,
            scheduled_at: isoDate,
          }),
        });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || "Failed to save post edit");
        }
      }

      // Update local state
      const updatedPosts = (activeCampaign.posts || []).map((p: any) => {
        if (p.id === editingPost.id) {
          return {
            ...p,
            title: editTitle,
            hook: editHook,
            campaign_hook: editHook,
            content: editContent,
            scheduled_at: isoDate,
            date: editDate,
            time: editTime,
          };
        }
        return p;
      });

      setActiveCampaign({ ...activeCampaign, posts: updatedPosts });
      setEditingPost(null);
      setToastMessage("Post updated successfully!");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update post");
    } finally {
      setSavingEdit(false);
    }
  };

  // 7. Delete a single post from Campaign & Database
  const handleDeletePost = async (postId: string) => {
    if (!activeCampaign) return;
    setActionInProgress(true);
    try {
      if (activeCampaign.id) {
        const res = await fetch(`/api/campaigns/${activeCampaign.id}/posts/${postId}`, {
          method: "DELETE",
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to delete post");
        }
      }

      // Update local state
      const remainingPosts = (activeCampaign.posts || []).filter((p: any) => p.id !== postId);
      setActiveCampaign({
        ...activeCampaign,
        posts: remainingPosts,
        total_posts: remainingPosts.length,
      });

      setDeletingPostId(null);
      setToastMessage("Post deleted from campaign.");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to delete post");
    } finally {
      setActionInProgress(false);
    }
  };

  // 8. Delete an Entire Campaign
  const handleDeleteCampaign = async (campaignId: string) => {
    setActionInProgress(true);
    try {
      const res = await fetch(`/api/campaigns/${campaignId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete campaign");
      }

      // Remove from list & reset active if current
      setCampaignsList((prev) => prev.filter((c) => c.id !== campaignId));
      if (activeCampaign?.id === campaignId) {
        setActiveCampaign(null);
        setViewMode(campaignsList.length > 1 ? "hub" : "generator");
      }
      setDeletingCampaignId(null);
      setToastMessage("Campaign deleted successfully.");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to delete campaign");
    } finally {
      setActionInProgress(false);
    }
  };

  // 9. WebP Image Upload for an Individual Post
  const handleTriggerImageUpload = (postId: string) => {
    setTargetPostForUpload(postId);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleFilePickedForPost = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetPostForUpload || !activeCampaign) return;

    const postId = targetPostForUpload;
    setUploadingImagePostId(postId);
    setError(null);

    try {
      // 1. Convert to WebP in browser Canvas
      const webpResult: WebPConversionResult = await convertImageFileToWebP(file, {
        quality: 0.85,
        maxWidth: 2048,
        maxHeight: 2048,
      });

      setUploadStats((prev) => ({
        ...prev,
        [postId]: `${Math.round(webpResult.originalSize / 1024)}KB → ${Math.round(webpResult.newSize / 1024)}KB (${webpResult.savingsPercent}% saved)`,
      }));

      // 2. Upload to Supabase Storage: bucket 'media'
      const timestamp = Date.now();
      const storagePath = `campaigns/${activeCampaign.id || "temp"}/${postId}-${timestamp}.webp`;

      const { error: uploadErr } = await supabase.storage
        .from("media")
        .upload(storagePath, webpResult.file, {
          contentType: "image/webp",
          upsert: true,
        });

      if (uploadErr) {
        throw new Error(`Storage upload failed: ${uploadErr.message}`);
      }

      // 3. Link to Post Media via Backend
      if (activeCampaign.id) {
        await fetch(`/api/campaigns/${activeCampaign.id}/posts/${postId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            media_storage_path: storagePath,
          }),
        });
      }

      // 4. Update Local State
      const updatedPosts = (activeCampaign.posts || []).map((p: any) => {
        if (p.id === postId) {
          return {
            ...p,
            suggested_image_url: webpResult.previewUrl,
            media: [
              {
                id: `local-${timestamp}`,
                post_id: postId,
                storage_path: storagePath,
                media_type: "image",
                mime_type: "image/webp",
                public_url: webpResult.previewUrl,
              },
            ],
          };
        }
        return p;
      });

      setActiveCampaign({ ...activeCampaign, posts: updatedPosts });
      setToastMessage(`Image converted to WebP & saved (${webpResult.savingsPercent}% smaller)!`);
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err: any) {
      console.error("WebP upload error:", err);
      setError(`Failed to optimize and upload image: ${err.message}`);
    } finally {
      setUploadingImagePostId(null);
      setTargetPostForUpload(null);
    }
  };

  // Remove image from a post
  const handleRemoveImageFromPost = async (postId: string) => {
    if (!activeCampaign) return;
    try {
      if (activeCampaign.id) {
        await fetch(`/api/campaigns/${activeCampaign.id}/posts/${postId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ remove_media: true }),
        });
      }

      const updatedPosts = (activeCampaign.posts || []).map((p: any) => {
        if (p.id === postId) {
          return {
            ...p,
            suggested_image_url: null,
            media: [],
          };
        }
        return p;
      });

      setActiveCampaign({ ...activeCampaign, posts: updatedPosts });
    } catch (err: any) {
      setError("Failed to remove image");
    }
  };

  // 10. Copy text helper
  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // 11. Schedule All Posts in Active Campaign
  const handleScheduleAll = async () => {
    if (!activeCampaign || !activeCampaign.posts || activeCampaign.posts.length === 0) return;
    setScheduling(true);
    setError(null);

    try {
      if (activeCampaign.id) {
        // Batch schedule via dedicated endpoint
        const res = await fetch(`/api/campaigns/${activeCampaign.id}/schedule`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            social_account_id: selectedAccountId || activeCampaign.social_account_id,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to schedule posts");

        setScheduledSuccess(data.scheduledCount);

        // Update local status of posts to 'scheduled'
        const updatedPosts = (activeCampaign.posts || []).map((p: any) => ({
          ...p,
          status: "scheduled",
        }));
        setActiveCampaign({
          ...activeCampaign,
          status: "scheduled",
          posts: updatedPosts,
        });
      } else {
        // Fallback schedule-batch
        const res = await fetch("/api/campaigns/schedule-batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            posts: activeCampaign.posts,
            social_account_id: selectedAccountId,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to schedule posts");
        setScheduledSuccess(data.scheduledCount);
      }

      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
      });

      fetchCampaigns();
    } catch (err: any) {
      setError(err.message || "Failed to schedule campaign");
    } finally {
      setScheduling(false);
    }
  };

  // Filter posts in active campaign
  const filteredPosts = (activeCampaign?.posts || []).filter((p: any) => {
    if (selectedPillar !== "All" && (p.campaign_pillar || p.pillar) !== selectedPillar) return false;
    if (selectedStatusFilter !== "all" && p.status !== selectedStatusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Hidden file input for WebP upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/jpg"
        onChange={handleFilePickedForPost}
        className="hidden"
      />

      {/* ─── Top Navigation & Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Target className="h-5 w-5 text-[#0a66c2]" />
              <span>LinkedIn Campaigns</span>
            </h1>

            {viewMode === "editor" && activeCampaign && (
              <Badge variant="outline" className="text-xs font-semibold text-slate-700 bg-slate-50">
                {activeCampaign.name}
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Database-backed viral campaigns synthesized with WebP visuals, daily scheduling & real-time analytics.
          </p>
        </div>

        {/* View Switcher / Action CTAs */}
        <div className="flex items-center gap-2">
          {viewMode !== "hub" && campaignsList.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setViewMode("hub");
                setActiveCampaign(null);
                setScheduledSuccess(null);
              }}
              className="text-xs font-semibold text-slate-700 h-8 gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Campaigns ({campaignsList.length})</span>
            </Button>
          )}

          {viewMode !== "generator" && (
            <Button
              size="sm"
              onClick={() => {
                setViewMode("generator");
                setActiveCampaign(null);
                setScheduledSuccess(null);
              }}
              className="bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-bold h-8 gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Campaign</span>
            </Button>
          )}

          {viewMode === "editor" && activeCampaign && (
            <Button
              size="sm"
              onClick={handleScheduleAll}
              disabled={scheduling}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-8 gap-1.5 shadow-xs cursor-pointer"
            >
              {scheduling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              <span>Schedule All Drafts</span>
            </Button>
          )}
        </div>
      </div>

      {/* ─── Toast Notice ──────────────────────────────────────────────────────── */}
      {toastMessage && (
        <div className="p-3 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-emerald-500 hover:text-emerald-800 cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ─── Error Alert ──────────────────────────────────────────────────────── */}
      {error && (
        <div className="p-3.5 bg-red-50 text-red-900 border border-red-200 rounded-xl text-xs flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-700 font-bold pl-2 cursor-pointer">
            ×
          </button>
        </div>
      )}

      {/* ─── Migration Notice (If remote Supabase table is pending) ───────────── */}
      {migrationRequired && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-2 text-amber-900">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <span>Database Setup: SQL Migration Ready</span>
          </div>
          <p className="text-amber-800">
            The database migration script `supabase/migrations/20261022000000_campaigns_system.sql` is ready. Run it in your Supabase SQL Editor to enable full campaigns management.
          </p>
        </div>
      )}

      {/* ─── Scheduled Success Banner ─────────────────────────────────────────── */}
      {scheduledSuccess !== null && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>Successfully scheduled {scheduledSuccess} posts for your campaign!</span>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
              Status: Live Queue
            </span>
          </div>
          <p className="text-xs text-emerald-800">
            All posts are now in your publishing queue with their exact scheduled dates and times. The auto-dispatcher will publish them live to LinkedIn.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <Link href="/posts">
              <Button size="sm" className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                View in Posts & Queue
              </Button>
            </Link>
            <Link href="/calendar">
              <Button size="sm" variant="outline" className="h-7 text-xs border-emerald-300 text-emerald-800 hover:bg-emerald-100">
                View on Calendar
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* ─── VIEW 1: CAMPAIGNS HUB (List of Saved Campaigns) ─────────────────── */}
      {viewMode === "hub" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#0a66c2]" />
              <span>Your Saved Campaigns ({campaignsList.length})</span>
            </h2>
          </div>

          {loadingCampaigns ? (
            <div className="p-12 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-[#0a66c2] mb-2" />
              <p className="text-xs">Loading your saved campaigns from Supabase...</p>
            </div>
          ) : campaignsList.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-dashed border-slate-200 space-y-3">
              <Target className="h-10 w-10 text-slate-300 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-700">No campaigns created yet</p>
                <p className="text-xs text-slate-400">Generate your first multi-day LinkedIn growth campaign.</p>
              </div>
              <Button
                size="sm"
                onClick={() => setViewMode("generator")}
                className="bg-[#0a66c2] text-white text-xs font-bold"
              >
                Create Your First Campaign
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {campaignsList.map((c) => {
                const total = c.total_posts || c.stats?.total || 0;
                const scheduled = c.stats?.scheduled || 0;
                const published = c.stats?.published || 0;
                const drafts = c.stats?.drafts || total - scheduled - published;

                return (
                  <Card
                    key={c.id}
                    className="border-slate-200 hover:border-blue-300 transition-all shadow-2xs hover:shadow-xs group flex flex-col justify-between"
                  >
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <CardTitle className="text-sm font-bold text-slate-900 group-hover:text-[#0a66c2] transition-colors line-clamp-1">
                            {c.name}
                          </CardTitle>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {c.start_date} to {c.end_date}
                            </span>
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] font-bold capitalize shrink-0",
                            c.status === "scheduled"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : c.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          )}
                        >
                          {c.status}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 pt-1 space-y-3">
                      <p className="text-xs text-slate-600 line-clamp-2 italic">
                        &quot;{c.brief}&quot;
                      </p>

                      {/* Account preview */}
                      {c.social_account && (
                        <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg text-xs">
                          {c.social_account.avatar_url ? (
                            <img
                              src={c.social_account.avatar_url}
                              alt={c.social_account.name}
                              className="h-5 w-5 rounded-full"
                            />
                          ) : (
                            <Users2 className="h-5 w-5 text-slate-400" />
                          )}
                          <span className="font-medium text-slate-700 truncate">
                            {c.social_account.name}
                          </span>
                        </div>
                      )}

                      {/* Post Status Progress */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                          <span>{total} Total Posts</span>
                          <span className="text-emerald-700">{published} Published</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                          <div
                            style={{ width: `${total > 0 ? (published / total) * 100 : 0}%` }}
                            className="bg-emerald-500 h-full"
                            title={`${published} Published`}
                          />
                          <div
                            style={{ width: `${total > 0 ? (scheduled / total) * 100 : 0}%` }}
                            className="bg-blue-500 h-full"
                            title={`${scheduled} Scheduled`}
                          />
                          <div
                            style={{ width: `${total > 0 ? (drafts / total) * 100 : 0}%` }}
                            className="bg-amber-400 h-full"
                            title={`${drafts} Drafts`}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>{drafts} Drafts</span>
                          <span>{scheduled} Scheduled</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => loadCampaignDetails(c.id)}
                          className="h-7 text-xs font-semibold text-slate-700 hover:text-[#0a66c2] hover:bg-blue-50 flex-1 cursor-pointer"
                        >
                          Open & Edit Posts
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeletingCampaignId(c.id)}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── VIEW 2: CAMPAIGN GENERATOR FORM ─────────────────────────────────── */}
      {viewMode === "generator" && (
        <Card className="border-slate-200 shadow-2xs">
          <CardHeader className="p-5 pb-3 border-b border-slate-100">
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0a66c2]" />
                <span>Campaign Brief, Dates & LinkedIn Target Account</span>
              </span>
              <Badge variant="outline" className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border-emerald-200">
                Auto-Saves to Supabase Database
              </Badge>
            </CardTitle>
          </CardHeader>

          <CardContent className="p-5">
            <form onSubmit={handleGenerateCampaign} className="space-y-5">
              {/* Linked LinkedIn Account Selector */}
              <div className="space-y-1.5 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Users2 className="h-3.5 w-3.5 text-[#0a66c2]" />
                  <span>Target LinkedIn Account</span>
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <select
                    value={selectedAccountId}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    className="w-full sm:w-80 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
                  >
                    {accounts.length === 0 ? (
                      <option value="">No accounts connected yet</option>
                    ) : (
                      accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} ({acc.account_type === "organization" ? "Company Page" : "Personal Profile"})
                        </option>
                      ))
                    )}
                  </select>
                  <span className="text-[11px] text-slate-400">
                    All generated posts will be stored as drafts targeting this account.
                  </span>
                </div>
              </div>

              {/* Brief Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-[#0a66c2]" />
                    <span>Campaign Brief / Product Theme</span>
                  </label>
                  <span className="text-[11px] text-slate-400">Required</span>
                </div>
                <textarea
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="e.g., We are launching our AI-powered code review platform for engineering teams. Focus on dev productivity, cutting PR review times, and actionable engineering playbooks."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0a66c2] focus:bg-white transition-all"
                />
              </div>

              {/* Website Scraper URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#0a66c2]" />
                  <span>Website Intelligence (Optional)</span>
                </label>
                <div className="flex gap-2">
                  <Input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourproduct.com"
                    className="text-xs h-9 bg-slate-50 border-slate-200"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleInspectUrl}
                    disabled={inspectingUrl || !websiteUrl}
                    className="text-xs h-9 px-3 shrink-0 font-medium cursor-pointer"
                  >
                    {inspectingUrl ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Inspect URL"}
                  </Button>
                </div>
                {scrapedPreview && (
                  <div className="p-2.5 bg-blue-50/60 border border-blue-200 rounded-lg text-xs space-y-1">
                    <p className="font-bold text-blue-900">{scrapedPreview.title}</p>
                    <p className="text-blue-700 text-[11px] line-clamp-1">{scrapedPreview.description}</p>
                  </div>
                )}
              </div>

              {/* Target Audience & Tone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Target Audience</label>
                  <Input
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="text-xs h-9 bg-slate-50 border-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Brand Voice / Tone</label>
                  <Input
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="text-xs h-9 bg-slate-50 border-slate-200"
                  />
                </div>
              </div>

              {/* Date Range & Posting Schedule Mode */}
              <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[#0a66c2]" />
                    <span>Exact Date Range & Schedule Mode</span>
                  </span>
                  <Badge className="bg-[#0a66c2] text-white text-[11px] font-bold">
                    {rangeCalculation.stats.scheduleCount} Total Posts Planned
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Start Date</label>
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="text-xs h-8 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">End Date</label>
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="text-xs h-8 bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Daily Posting Time</label>
                    <Input
                      type="time"
                      value={postingTime}
                      onChange={(e) => setPostingTime(e.target.value)}
                      className="text-xs h-8 bg-white"
                    />
                  </div>
                </div>

                {/* Posting mode chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/60">
                  <span className="text-[11px] text-slate-500 font-medium">Cadence:</span>
                  {(["weekdays", "everyday", "custom"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPostingMode(mode)}
                      className={cn(
                        "px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-all cursor-pointer",
                        postingMode === mode
                          ? "bg-[#0a66c2] text-white"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                      )}
                    >
                      {mode === "weekdays" ? "Mon - Fri Only" : mode === "everyday" ? "Every Day (7 Days)" : "Custom Days"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit CTA */}
              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setViewMode(campaignsList.length > 0 ? "hub" : "generator")}
                  className="text-xs text-slate-500"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={generating}
                  className="bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-bold h-9 px-5 gap-2 shadow-sm cursor-pointer"
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{generationStep || "Synthesizing Campaign..."}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Generate & Save Campaign ({rangeCalculation.stats.scheduleCount} Posts)</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* ─── VIEW 3: ACTIVE CAMPAIGN DAILY TIMELINE & POST EDITOR ────────────── */}
      {viewMode === "editor" && activeCampaign && (
        <div className="space-y-5">
          {/* Campaign Strategy Summary Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>{activeCampaign.name}</span>
                  <Badge
                    variant="outline"
                    className="text-[10px] font-bold text-blue-700 bg-blue-50 border-blue-200 uppercase"
                  >
                    {activeCampaign.status}
                  </Badge>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeCampaign.start_date} to {activeCampaign.end_date} • Cadence: {activeCampaign.posting_mode} @ {activeCampaign.posting_time}
                </p>
              </div>

              {/* Campaign Quick Actions */}
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleScheduleAll}
                  disabled={scheduling}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-8 gap-1.5 shadow-xs cursor-pointer"
                >
                  {scheduling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                  <span>Schedule All ({activeCampaign.posts?.length || 0})</span>
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDeletingCampaignId(activeCampaign.id)}
                  className="text-xs font-semibold text-rose-700 border-rose-200 hover:bg-rose-50 h-8 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  <span>Delete Campaign</span>
                </Button>
              </div>
            </div>

            {/* Strategy snippet */}
            {activeCampaign.brief && (
              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <span className="font-semibold text-slate-700 mr-1">Brief:</span>
                {activeCampaign.brief}
              </p>
            )}
          </div>

          {/* Filters Bar: Pillars & Status */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Pillar Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="text-slate-400 font-semibold text-[11px] mr-1">Pillar:</span>
                {["All", "Authority", "Contrarian", "Story", "Conversion"].map((pillar) => {
                  const active = selectedPillar === pillar;
                  return (
                    <button
                      key={pillar}
                      onClick={() => setSelectedPillar(pillar)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                        active
                          ? "bg-blue-50 text-[#0a66c2] border border-blue-200"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                      )}
                    >
                      {pillar}
                    </button>
                  );
                })}
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-semibold text-[11px] mr-1">Status:</span>
                {["all", "draft", "scheduled", "published"].map((st) => {
                  const active = selectedStatusFilter === st;
                  return (
                    <button
                      key={st}
                      onClick={() => setSelectedStatusFilter(st)}
                      className={cn(
                        "px-2 py-0.5 rounded text-[11px] font-semibold capitalize transition-all cursor-pointer",
                        active
                          ? "bg-slate-900 text-white"
                          : "text-slate-500 hover:text-slate-800"
                      )}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Daily Posts List */}
          <div className="space-y-4">
            {filteredPosts.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-400 text-xs">
                No posts match your selected filter criteria.
              </div>
            ) : (
              filteredPosts.map((post: any, index: number) => {
                const dayNum = post.campaign_day_number || index + 1;
                const pillar = post.campaign_pillar || post.pillar || "Authority";
                const archetype = post.campaign_archetype || post.archetype || "Actionable Playbook";
                const hook = post.campaign_hook || post.hook || "";
                const content = post.content || "";
                const scheduledDateStr = post.scheduled_at || post.date || "";
                const isExpanded = expandedPostIds.has(post.id);
                const pillarStyle = PILLAR_COLORS[pillar] || PILLAR_COLORS.Authority;
                const archetypeStyle = ARCHETYPE_STYLES[archetype] || ARCHETYPE_STYLES["Actionable Playbook"];

                // Check for media
                const imageUrl =
                  post.media?.[0]?.public_url ||
                  post.media?.[0]?.storage_path ||
                  post.suggested_image_url;

                const isUploadingThisImage = uploadingImagePostId === post.id;
                const statsInfo = uploadStats[post.id];

                return (
                  <Card
                    key={post.id || index}
                    className="border-slate-200 shadow-2xs hover:border-slate-300 transition-all bg-white"
                  >
                    <CardHeader className="p-4 pb-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        {/* Day & Date info */}
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md">
                            Day {dayNum}
                          </span>
                          <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            <span>
                              {scheduledDateStr ? new Date(scheduledDateStr).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "Scheduled"}
                            </span>
                          </span>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>
                              {scheduledDateStr ? new Date(scheduledDateStr).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "09:00 AM"}
                            </span>
                          </span>
                        </div>

                        {/* Status & Strategy Badges */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-[10px] font-bold capitalize",
                              post.status === "scheduled"
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : post.status === "published"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            )}
                          >
                            {post.status || "draft"}
                          </Badge>

                          <Badge
                            variant="outline"
                            className={cn("text-[10px] font-bold", pillarStyle.bg, pillarStyle.text, pillarStyle.border)}
                          >
                            {pillar}
                          </Badge>

                          <Badge
                            variant="outline"
                            className={cn("text-[10px] font-medium", archetypeStyle.bg, archetypeStyle.text, archetypeStyle.border)}
                          >
                            {archetype}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 pt-2 space-y-3">
                      {/* Hook display */}
                      {hook && (
                        <div className="p-2.5 bg-slate-50/90 rounded-lg border border-slate-100 text-xs space-y-0.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Zap className="h-3 w-3 text-amber-500" />
                            <span>Primary Hook</span>
                          </span>
                          <p className="font-semibold text-slate-800 italic">&quot;{hook}&quot;</p>
                        </div>
                      )}

                      {/* Content Preview */}
                      <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line font-sans">
                        {isExpanded ? content : `${content.slice(0, 240)}...`}
                      </div>

                      {content.length > 240 && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(post.id)}
                          className="text-xs font-semibold text-[#0a66c2] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              <span>Show Less</span>
                              <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              <span>Show Full Post ({content.length} chars)</span>
                              <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      )}

                      {/* ─── WebP Image Management Section ──────────────────────── */}
                      <div className="pt-2 border-t border-slate-100">
                        {imageUrl ? (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                            <div className="flex items-center gap-3">
                              <img
                                src={imageUrl}
                                alt="Post visual"
                                className="h-16 w-16 object-cover rounded-lg border border-slate-200 shadow-2xs shrink-0"
                              />
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <Badge className="bg-emerald-600 text-white text-[10px] font-bold">
                                    WebP Optimized
                                  </Badge>
                                  {statsInfo && (
                                    <span className="text-[11px] text-emerald-700 font-semibold">{statsInfo}</span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-500">Stored in Supabase Storage `media/`</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleTriggerImageUpload(post.id)}
                                disabled={isUploadingThisImage}
                                className="h-7 text-xs font-semibold text-slate-700 cursor-pointer"
                              >
                                {isUploadingThisImage ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Upload className="h-3 w-3 mr-1" />}
                                <span>Replace Image</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleRemoveImageFromPost(post.id)}
                                className="h-7 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <ImageIcon className="h-4 w-4 text-slate-400 shrink-0" />
                              <span className="text-[11px]">
                                {post.campaign_image_prompt || post.suggested_image_prompt
                                  ? `Visual Prompt: "${(post.campaign_image_prompt || post.suggested_image_prompt).slice(0, 70)}..."`
                                  : "No image attached for this day."}
                              </span>
                            </div>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleTriggerImageUpload(post.id)}
                              disabled={isUploadingThisImage}
                              className="h-7 text-xs font-semibold text-slate-700 bg-white hover:text-[#0a66c2] hover:bg-blue-50 cursor-pointer shrink-0"
                            >
                              {isUploadingThisImage ? (
                                <>
                                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                                  <span>Converting WebP...</span>
                                </>
                              ) : (
                                <>
                                  <Upload className="h-3 w-3 mr-1" />
                                  <span>Add Image (Auto WebP)</span>
                                </>
                              )}
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Post Actions Footer */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditModal(post)}
                            className="h-7 text-xs font-semibold text-slate-700 hover:text-[#0a66c2] hover:bg-blue-50 cursor-pointer"
                          >
                            <Edit2 className="h-3 w-3 mr-1" />
                            <span>Edit Post</span>
                          </Button>

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeletingPostId(post.id)}
                            className="h-7 text-xs text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            <span>Delete</span>
                          </Button>
                        </div>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCopy(post.id, content)}
                          className="h-7 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          {copiedId === post.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600 mr-1" />
                              <span className="text-emerald-700">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 mr-1" />
                              <span>Copy Text</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ─── MODAL: EDIT POST ────────────────────────────────────────────────── */}
      {editingPost && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <Edit2 className="h-4 w-4 text-[#0a66c2]" />
                <span>Edit Post Details</span>
              </h3>
              <button
                onClick={() => setEditingPost(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSavePostEdit} className="p-4 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Title / Angle</label>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="text-xs h-8"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Hook</label>
                <Input
                  value={editHook}
                  onChange={(e) => setEditHook(e.target.value)}
                  className="text-xs h-8"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Post Copy</label>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={8}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0a66c2] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Scheduled Date</label>
                  <Input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Scheduled Time</label>
                  <Input
                    type="time"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="text-xs h-8"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setEditingPost(null)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={savingEdit}
                  className="bg-[#0a66c2] text-white text-xs font-bold h-8 cursor-pointer"
                >
                  {savingEdit ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                  <span>Save Changes</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: CONFIRM DELETE POST ──────────────────────────────────────── */}
      {deletingPostId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-xl border border-slate-200 p-5 space-y-4 text-center">
            <div className="h-10 w-10 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-slate-900">Delete Post?</h3>
              <p className="text-xs text-slate-500">
                Are you sure you want to remove this post from your campaign? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeletingPostId(null)}
                className="text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => handleDeletePost(deletingPostId)}
                disabled={actionInProgress}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                {actionInProgress ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                <span>Delete Post</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL: CONFIRM DELETE CAMPAIGN ─────────────────────────────────── */}
      {deletingCampaignId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-xl border border-slate-200 p-5 space-y-4 text-center">
            <div className="h-10 w-10 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-slate-900">Delete Entire Campaign?</h3>
              <p className="text-xs text-slate-500">
                This will delete the campaign and its unpublished draft/scheduled posts. Any already-published posts will remain in your LinkedIn history.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeletingCampaignId(null)}
                className="text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => handleDeleteCampaign(deletingCampaignId)}
                disabled={actionInProgress}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                {actionInProgress ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                <span>Delete Campaign</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade to Pro Modal */}
      <UpgradeToProModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        triggerReason="campaign"
        onSuccess={() => {
          fetch("/api/billing/status")
            .then((r) => r.json())
            .then((b) => b?.plan && setBillingPlan(b.plan))
            .catch(() => {});
        }}
      />
    </div>
  );
}
