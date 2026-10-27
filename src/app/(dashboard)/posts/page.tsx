"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  Plus,
  Loader2,
  RefreshCw,
  LayoutList,
  CalendarDays,
  Search,
  ChevronLeft,
  ChevronRight,
  Send,
  Trash2,
  Edit,
  Copy,
  Check,
  FileText,
  AlertTriangle,
  ImageIcon,
  Film,
  FileCheck,
  Eye,
  ThumbsUp,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { Post, SocialAccount } from "@/types";
import { formatDateTime, cn } from "@/lib/utils";

// Format date into YYYY-MM-DD for fast O(1) map indexing
function toDateKey(dateInput: string | Date | null | undefined): string | null {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Friendly Date & Day Formatter (e.g. "Today, Oct 21" or "Wed, Aug 23")
function formatPostDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Unscheduled";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "Unscheduled";

  const todayKey = toDateKey(new Date());
  const postKey = toDateKey(d);

  const timeStr = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  if (postKey === todayKey) {
    return `Today at ${timeStr}`;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (postKey === toDateKey(yesterday)) {
    return `Yesterday at ${timeStr}`;
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (postKey === toDateKey(tomorrow)) {
    return `Tomorrow at ${timeStr}`;
  }

  return `${d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at ${timeStr}`;
}

export default function PostsPage() {
  const router = useRouter();
  const supabase = createClient();

  // State
  const [posts, setPosts] = useState<Post[]>([]);
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // View & Filters (Simple flat chips)
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Action states
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Calendar State
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(() => toDateKey(new Date()));

  // 1. Concurrent Optimized Data Fetch
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const SAFE_ACCOUNT_FIELDS = "id, workspace_id, provider, account_type, provider_account_id, name, username, avatar_url, headline, status, scopes, expires_at, created_at, updated_at";
      const [postsRes, accsRes] = await Promise.all([
        fetch("/api/posts"),
        supabase.from("social_accounts").select(SAFE_ACCOUNT_FIELDS).order("created_at", { ascending: true }),
      ]);
      const postsData = await postsRes.json();
      if (postsData.posts) setPosts(postsData.posts);
      if (accsRes.data) setAccounts(accsRes.data as any);
    } catch (err) {
      console.error("Failed to load posts:", err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  const handleSyncLinkedIn = async () => {
    setSyncing(true);
    try {
      const targetAcc =
        accounts.find((a) => (a.name || "").toLowerCase().includes("sangamesh")) ||
        accounts[0];
      if (targetAcc) {
        await fetch("/api/sync/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ account_id: targetAcc.id }),
        });
      }
      await fetchData();
    } catch (e) {
      console.error("Sync error:", e);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-dispatch check: If there are scheduled posts, poll every 20 seconds to trigger publish when time arrives
  useEffect(() => {
    const hasScheduled = posts.some((p) => p.status === "scheduled");
    if (!hasScheduled) return;

    const interval = setInterval(() => {
      fetchData();
    }, 20000);

    return () => clearInterval(interval);
  }, [posts, fetchData]);

  // 2. Optimized Memoized Stats
  const accountStats = useMemo(() => {
    const counts: Record<string, number> = { all: posts.length };
    posts.forEach((p) => {
      const id = p.social_account_id || "unassigned";
      counts[id] = (counts[id] || 0) + 1;
    });
    return counts;
  }, [posts]);

  const statusCounts = useMemo(() => ({
    all: posts.length,
    scheduled: posts.filter((p) => p.status === "scheduled").length,
    published: posts.filter((p) => p.status === "published").length,
    draft: posts.filter((p) => p.status === "draft").length,
    failed: posts.filter((p) => p.status === "failed").length,
  }), [posts]);

  // 3. Filtered Posts (O(N) single-pass)
  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedAccountId !== "all") {
        if (selectedAccountId === "unassigned" && p.social_account_id) return false;
        if (selectedAccountId !== "unassigned" && p.social_account_id !== selectedAccountId) return false;
      }
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (q && !p.content?.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [posts, selectedAccountId, statusFilter, searchQuery]);

  // Index posts by Date key for O(1) Calendar lookup
  const postsByDateMap = useMemo(() => {
    const map = new Map<string, Post[]>();
    filteredPosts.forEach((post) => {
      const key = toDateKey(post.scheduled_at) || toDateKey(post.published_at) || toDateKey(post.created_at) || "undated";
      const list = map.get(key) || [];
      list.push(post);
      map.set(key, list);
    });
    return map;
  }, [filteredPosts]);

  // 4. Actions
  const handlePublishNow = async (postId: string) => {
    setActionLoadingId(postId);
    try {
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post_id: postId }),
      });
      if (res.ok) await fetchData();
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDelete = async (post: Post) => {
    const isLiveOnLinkedIn = post.status === "published" && post.provider_post_id;
    const confirmPrompt = isLiveOnLinkedIn
      ? "This post was published on LinkedIn. Deleting it will permanently remove it from your LinkedIn profile as well. Proceed?"
      : "Delete this post?";

    if (!confirm(confirmPrompt)) return;
    setActionLoadingId(post.id);
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      const data = await res.json();
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
      if (data.deletedFromLinkedIn) {
        // Post deleted on LinkedIn successfully
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // 5. Calendar Matrix
  const calYear = calendarDate.getFullYear();
  const calMonth = calendarDate.getMonth();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const totalDays = new Date(calYear, calMonth + 1, 0).getDate();

  const calendarCells = useMemo(() => {
    const cells: { day: number | null; key: string | null }[] = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, key: null });
    for (let d = 1; d <= totalDays; d++) {
      const key = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, key });
    }
    return cells;
  }, [calYear, calMonth, firstDay, totalDays]);

  const todayKey = toDateKey(new Date());
  const selectedDayPosts = selectedDayKey ? postsByDateMap.get(selectedDayKey) || [] : [];

  return (
    <div className="space-y-4 max-w-6xl mx-auto">
      {/* ─── Compact Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-5 py-4 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Posts & Publishing Queue</h1>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {posts.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Manage and review your automated LinkedIn posting schedule.</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                viewMode === "list" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              <LayoutList className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode("calendar")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                viewMode === "calendar" ? "bg-white text-[#0a66c2] shadow-xs" : "text-slate-600 hover:text-slate-900"
              )}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Calendar</span>
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchData}
            disabled={loading}
            className="h-8 px-2.5 text-xs text-slate-700 border-slate-200"
            title="Refresh"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin text-[#0a66c2]")} />
          </Button>

          <Button
            size="sm"
            onClick={handleSyncLinkedIn}
            disabled={syncing || loading}
            className="h-8 bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-bold gap-1.5 shadow-xs cursor-pointer"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
            <span>{syncing ? "Syncing..." : "Sync LinkedIn"}</span>
          </Button>

          <Link href="/compose">
            <Button size="sm" className="h-8 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold gap-1 shadow-xs cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>New Post</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── Unified Minimalist Filters (Flat Chips, No Nested Boxes) ───────── */}
      <div className="bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-xs space-y-3">
        {/* Row 1: Target Account Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 text-xs">
          <span className="text-slate-400 font-medium text-[11px] shrink-0 mr-1">Account:</span>

          <button
            onClick={() => setSelectedAccountId("all")}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer border",
              selectedAccountId === "all"
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
            )}
          >
            All Accounts ({accountStats.all || 0})
          </button>

          {accounts.map((acc) => {
            const count = accountStats[acc.id] || 0;
            const isSelected = selectedAccountId === acc.id;
            return (
              <button
                key={acc.id}
                onClick={() => setSelectedAccountId(acc.id)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer border",
                  isSelected
                    ? "bg-[#0a66c2] text-white border-[#0a66c2]"
                    : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                )}
              >
                {acc.name} ({count})
              </button>
            );
          })}

          {accountStats["unassigned"] ? (
            <button
              onClick={() => setSelectedAccountId("unassigned")}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer border",
                selectedAccountId === "unassigned"
                  ? "bg-[#0a66c2] text-white border-[#0a66c2]"
                  : "bg-white hover:bg-slate-50 text-slate-600 border-slate-200"
              )}
            >
              Unassigned ({accountStats["unassigned"]})
            </button>
          ) : null}
        </div>

        {/* Row 2: Status Chips & Search Input */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-slate-400 font-medium text-[11px] shrink-0 mr-1">Status:</span>
            {[
              { id: "all", label: "All", count: statusCounts.all },
              { id: "scheduled", label: "Scheduled", count: statusCounts.scheduled },
              { id: "published", label: "Published", count: statusCounts.published },
              { id: "draft", label: "Drafts", count: statusCounts.draft },
              { id: "failed", label: "Failed", count: statusCounts.failed },
            ].map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                    active
                      ? "bg-blue-50 text-[#0a66c2] font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  )}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          {/* Compact Search */}
          <div className="relative w-full sm:w-60">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-2.5 py-1 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0a66c2] focus:bg-white"
            />
          </div>
        </div>
      </div>

      {/* ─── LIST VIEW (Clean & Minimalist Feed) ────────────────────────────── */}
      {viewMode === "list" && (
        <div className="space-y-3">
          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#0a66c2] mx-auto" />
              <p className="text-xs text-slate-500 mt-2">Loading posts...</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-2">
              <FileText className="h-8 w-8 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-700">No posts found</p>
              <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                No posts match your selected account or status filters.
              </p>
              <Link href="/compose">
                <Button size="sm" className="bg-[#0a66c2] text-xs font-bold mt-2">
                  Compose Post
                </Button>
              </Link>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const isActionLoading = actionLoadingId === post.id;
              const hasCopied = copiedId === post.id;
              const accountName = post.social_account?.name || "Personal Profile";
              const dateDisplay = formatPostDate(post.scheduled_at || post.published_at || post.created_at);

              return (
                <div
                  key={post.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:border-slate-300 transition-all shadow-2xs space-y-2.5"
                >
                  {/* Post Top Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant={
                          post.status === "published"
                            ? "success"
                            : post.status === "scheduled"
                            ? "info"
                            : post.status === "failed"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5"
                      >
                        {post.status}
                      </Badge>

                      <span className="font-semibold text-slate-700 text-xs">
                        {accountName}
                      </span>

                      <span className="text-slate-300">•</span>

                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span>{dateDisplay}</span>
                      </span>

                      {post.media && post.media.length > 0 && (
                        <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded capitalize">
                          {post.media[0].media_type}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5">
                      {post.status !== "published" && (
                        <Button
                          size="sm"
                          onClick={() => handlePublishNow(post.id)}
                          disabled={isActionLoading}
                          className="h-7 px-2.5 bg-[#0a66c2] hover:bg-[#004182] text-white text-[11px] font-bold gap-1"
                        >
                          {isActionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                          <span>Publish</span>
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCopy(post.id, post.content)}
                        className="h-7 px-2 text-xs text-slate-600 hover:bg-slate-100"
                        title="Copy text"
                      >
                        {hasCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => router.push(`/compose?id=${post.id}`)}
                        className="h-7 px-2 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                        title="Edit in Composer"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(post)}
                        disabled={isActionLoading}
                        className="h-7 px-2 text-slate-400 hover:text-red-600 hover:bg-red-50"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Post Content & Media Thumbnail */}
                  <div className="flex gap-3 items-start justify-between">
                    <p className="flex-1 text-xs sm:text-sm text-slate-800 leading-relaxed line-clamp-3 whitespace-pre-line font-normal">
                      {post.content}
                    </p>
                    {post.media && post.media.length > 0 && post.media[0]?.storage_path && (
                      <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-50">
                        <img
                          src={post.media[0].storage_path}
                          alt="Post attachment"
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>

                  {/* Real-time LinkedIn metrics if published */}
                  {post.status === "published" && (
                    <div className="flex items-center gap-3 sm:gap-5 pt-2 border-t border-slate-100 text-[11px] font-semibold text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1 text-[#0a66c2]">
                        <Eye className="h-3.5 w-3.5" />
                        {Number((Array.isArray(post.analytics) ? post.analytics[0]?.impressions : (post.analytics as any)?.impressions) || 0)} impressions
                      </span>
                      <span className="flex items-center gap-1 text-emerald-600">
                        <ThumbsUp className="h-3.5 w-3.5" />
                        {Number((Array.isArray(post.analytics) ? post.analytics[0]?.likes : (post.analytics as any)?.likes) || 0)} likes
                      </span>
                      <span className="flex items-center gap-1 text-purple-600">
                        <MessageSquare className="h-3.5 w-3.5" />
                        {Number((Array.isArray(post.analytics) ? post.analytics[0]?.comments : (post.analytics as any)?.comments) || 0)} comments
                      </span>
                      {post.provider_post_id && (
                        <span className="ml-auto text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded font-medium">
                          Live on LinkedIn
                        </span>
                      )}
                    </div>
                  )}

                  {/* Error notice if failed */}
                  {post.error_message && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-red-700 bg-red-50 border border-red-200/80 p-2.5 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                        <span>
                          {post.error_message.includes("REVOKED_ACCESS_TOKEN") || post.error_message.includes("401")
                            ? `LinkedIn authorization for ${accountName} has expired or was revoked. Please reconnect this account.`
                            : post.error_message}
                        </span>
                      </div>
                      {(post.error_message.includes("REVOKED_ACCESS_TOKEN") || post.error_message.includes("401")) && (
                        <Link href="/accounts">
                          <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] font-bold text-red-700 border-red-300 hover:bg-red-100 shrink-0 cursor-pointer">
                            Reconnect in Social Accounts
                          </Button>
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ─── CALENDAR VIEW (Minimalist Grid) ─────────────────────────────────── */}
      {viewMode === "calendar" && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs">
            {/* Calendar Month Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCalendarDate(new Date(calYear, calMonth - 1, 1))}
                  className="p-1 rounded-md hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-bold text-slate-900 min-w-[120px] text-center">
                  {monthNames[calMonth]} {calYear}
                </span>
                <button
                  onClick={() => setCalendarDate(new Date(calYear, calMonth + 1, 1))}
                  className="p-1 rounded-md hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCalendarDate(new Date());
                    setSelectedDayKey(todayKey);
                  }}
                  className="h-7 px-2.5 text-xs text-slate-700"
                >
                  Today
                </Button>

                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Published
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-blue-500" /> Scheduled
                  </span>
                </div>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100 gap-px grid grid-cols-7">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="bg-slate-50 py-2 text-center text-[11px] font-bold text-slate-500 uppercase">
                  {day}
                </div>
              ))}

              {calendarCells.map((cell, i) => {
                if (!cell.day || !cell.key) {
                  return <div key={`empty-${i}`} className="bg-slate-50/50 min-h-[90px]" />;
                }

                const dayPosts = postsByDateMap.get(cell.key) || [];
                const isToday = cell.key === todayKey;
                const isSelected = cell.key === selectedDayKey;

                return (
                  <div
                    key={cell.key}
                    onClick={() => setSelectedDayKey(cell.key)}
                    className={cn(
                      "bg-white min-h-[90px] p-2 flex flex-col justify-between cursor-pointer hover:bg-blue-50/30 transition-all",
                      isSelected && "ring-2 ring-[#0a66c2] bg-blue-50/20 z-10",
                      isToday && "bg-blue-50/40"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "h-5 w-5 rounded-full flex items-center justify-center text-xs font-bold",
                          isToday ? "bg-[#0a66c2] text-white" : isSelected ? "bg-slate-900 text-white" : "text-slate-700"
                        )}
                      >
                        {cell.day}
                      </span>
                      {dayPosts.length > 0 && (
                        <span className="text-[10px] font-semibold text-slate-400">{dayPosts.length}</span>
                      )}
                    </div>

                    <div className="space-y-1 mt-1 overflow-hidden">
                      {dayPosts.slice(0, 2).map((p) => (
                        <div
                          key={p.id}
                          className={cn(
                            "text-[10px] px-1 py-0.5 rounded truncate font-medium",
                            p.status === "published" ? "bg-emerald-50 text-emerald-800" : "bg-blue-50 text-blue-800"
                          )}
                          title={p.content}
                        >
                          {p.content}
                        </div>
                      ))}
                      {dayPosts.length > 2 && (
                        <span className="text-[9px] text-slate-400 pl-0.5">+{dayPosts.length - 2} more</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Date Drawer */}
          {selectedDayKey && (
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-800">
                  Posts on {selectedDayKey} ({selectedDayPosts.length})
                </span>
                <Link href="/compose">
                  <Button size="sm" className="h-7 text-xs bg-[#0a66c2] font-semibold gap-1">
                    <Plus className="h-3 w-3" />
                    <span>Schedule on This Day</span>
                  </Button>
                </Link>
              </div>

              {selectedDayPosts.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No posts for this date.</p>
              ) : (
                <div className="space-y-2">
                  {selectedDayPosts.map((post) => (
                    <div key={post.id} className="p-3 bg-slate-50 rounded-lg flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Badge variant={post.status === "published" ? "success" : "info"} className="text-[9px] uppercase px-1.5 py-0">
                            {post.status}
                          </Badge>
                          <span className="font-semibold text-slate-700">{post.social_account?.name || "Personal"}</span>
                        </div>
                        <p className="text-slate-800 line-clamp-1">{post.content}</p>
                      </div>
                      <Link href="/compose">
                        <Button size="sm" variant="outline" className="h-7 text-xs px-2 border-slate-200">
                          Edit
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
