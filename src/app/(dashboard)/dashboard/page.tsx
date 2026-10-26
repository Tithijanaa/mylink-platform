"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  TrendingUp,
  Sparkles,
  ArrowRight,
  PenTool,
  AlertCircle,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { Post } from "@/types";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function DashboardPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Creator");
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("name")
          .eq("id", user.id)
          .maybeSingle();

        const rawName =
          profile?.name ||
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          user.email?.split("@")[0] ||
          "Creator";
        setUserName(rawName.replace("undefined", "").trim() || "Creator");
      }

      try {
        const res = await fetch("/api/posts");
        const data = await res.json();
        if (data.posts) {
          setPosts(data.posts);
        }
      } catch (e) {
        console.error("Error loading posts:", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [supabase]);

  const scheduledPosts = posts.filter((p) => p.status === "scheduled");
  const publishedPosts = posts.filter((p) => p.status === "published");
  const draftPosts = posts.filter((p) => p.status === "draft");
  const nextScheduledPost = scheduledPosts[0] || null;

  // Real aggregate metrics calculated strictly from live data
  const totalImpressions = posts.reduce((acc, p) => acc + (p.analytics?.impressions || 0), 0);
  const totalLikes = posts.reduce((acc, p) => acc + (p.analytics?.likes || 0), 0);
  const totalComments = posts.reduce((acc, p) => acc + (p.analytics?.comments || 0), 0);
  const totalEngagements = totalLikes + totalComments;
  const avgEngagement = totalImpressions > 0 ? ((totalEngagements / totalImpressions) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-blue-900 via-[#0a66c2] to-blue-700 rounded-2xl p-8 text-white shadow-lg">
        <div className="space-y-1.5">
          <Badge variant="subtle" className="bg-white/20 text-white border-0 text-[11px] font-bold">
            LinkedIn Content OS
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {userName}
          </h1>
          <p className="text-blue-100 text-xs sm:text-sm max-w-xl">
            {scheduledPosts.length > 0
              ? `You have ${scheduledPosts.length} post${scheduledPosts.length > 1 ? "s" : ""} scheduled in your automated publishing pipeline.`
              : "Your automated publishing pipeline is ready. Create and schedule your next LinkedIn update."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/compose">
            <Button className="bg-white text-[#0a66c2] hover:bg-blue-50 font-bold shadow-md h-11 px-5">
              <PenTool className="h-4 w-4 mr-2" />
              <span>Create Post</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Scheduled Posts</p>
              <h3 className="text-2xl font-black text-slate-900">{scheduledPosts.length}</h3>
              <p className="text-[11px] text-slate-400 font-semibold">Active in queue</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-blue-50 text-[#0a66c2] flex items-center justify-center">
              <Clock className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Published</p>
              <h3 className="text-2xl font-black text-slate-900">{publishedPosts.length}</h3>
              <p className="text-[11px] text-slate-400 font-medium">Live on LinkedIn</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Impressions</p>
              <h3 className="text-2xl font-black text-slate-900">{totalImpressions.toLocaleString()}</h3>
              <p className="text-[11px] text-slate-400 font-medium">Real-time total</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Eye className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Engagements</p>
              <h3 className="text-2xl font-black text-slate-900">{totalEngagements.toLocaleString()}</h3>
              <p className="text-[11px] text-slate-400 font-semibold">{avgEngagement}% avg rate</p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sparkles className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Intelligence & Next Post Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Content Intelligence Insight */}
        <div className="lg:col-span-7 bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
              <Sparkles className="h-4 w-4" />
              <span>AI Content Intelligence</span>
            </div>
            <h3 className="text-xl font-bold leading-snug">
              Smart Hook & Timing Optimization
            </h3>
            <p className="text-xs text-purple-200 leading-relaxed">
              Every post you compose is scored across 6 dimensions (Hook strength, readability, tension, specificity, originality, and value) before publishing.
            </p>
          </div>

          <div className="pt-3 border-t border-purple-800/60 flex items-center justify-between">
            <span className="text-xs text-purple-300 font-medium">Recommended: Consistent 3-4 posts/week</span>
            <Link href="/compose">
              <Button size="sm" className="bg-purple-500 hover:bg-purple-600 text-white font-bold text-xs gap-1.5">
                <span>Start Composing</span>
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Next Scheduled Post Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#0a66c2]" /> Next Scheduled Post
              </span>
              {nextScheduledPost && <Badge variant="info">Scheduled</Badge>}
            </div>

            {nextScheduledPost ? (
              <>
                <p className="text-sm font-semibold text-slate-800 line-clamp-3 leading-relaxed">
                  {nextScheduledPost.content}
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  Publishing: {formatDateTime(nextScheduledPost.scheduled_at!)}
                </p>
              </>
            ) : (
              <div className="py-6 text-center space-y-2">
                <FileText className="h-8 w-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500 font-medium">No scheduled posts queued.</p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <Link href="/calendar" className="text-xs text-[#0a66c2] font-bold hover:underline">
              View Calendar
            </Link>
            <Link href="/compose">
              <Button size="sm" variant="outline" className="text-xs font-semibold">
                Schedule a Post
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Posts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Recent Content</h3>
            <p className="text-xs text-slate-500">All your drafts, scheduled, and published LinkedIn updates.</p>
          </div>
          <Link href="/posts">
            <Button size="sm" variant="outline" className="text-xs font-semibold">
              View All Posts
            </Button>
          </Link>
        </div>

        {posts.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {posts.slice(0, 5).map((post) => (
              <div key={post.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <p className="text-sm font-medium text-slate-900 line-clamp-1">{post.content}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span>{formatDate(post.created_at)}</span>
                    <span>•</span>
                    <span>{post.social_account?.name || "LinkedIn Personal"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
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
                  >
                    {post.status.toUpperCase()}
                  </Badge>
                  <Link href={`/compose`}>
                    <Button size="sm" variant="ghost" className="text-xs text-slate-600 hover:text-slate-900">
                      Edit
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center space-y-3">
            <PenTool className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No posts created yet</p>
            <Link href="/compose">
              <Button size="sm" className="bg-[#0a66c2] text-xs font-bold">
                Create Your First Post
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
