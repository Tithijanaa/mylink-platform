"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  TrendingUp,
  PenTool,
  Calendar,
  ExternalLink,
  Clock,
  ArrowRight,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Post } from "@/types";
import { formatDate } from "@/lib/utils";

export default function AnalyticsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(`/api/posts?t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.posts) {
        setPosts(data.posts);
      }
    } catch (e) {
      console.error("Error loading posts:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const publishedPosts = posts.filter((p) => p.status === "published");

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* ─── Header ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white px-6 py-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#0a66c2]" />
              <span>Performance Analytics</span>
            </h1>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              Coming Soon
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track views, likes, and reach on your LinkedIn posts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/compose">
            <Button size="sm" className="h-8.5 bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-bold gap-1.5 shadow-xs cursor-pointer">
              <PenTool className="h-3.5 w-3.5" />
              <span>Create Post</span>
            </Button>
          </Link>
          <Link href="/calendar">
            <Button size="sm" variant="outline" className="h-8.5 text-xs font-semibold text-slate-700 border-slate-200 gap-1.5 cursor-pointer">
              <Calendar className="h-3.5 w-3.5" />
              <span>Calendar</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── Clear, Minimal Explanation Box (No AI Icon, Direct Facts) ────────── */}
      <Card className="border-slate-200/80 bg-white shadow-2xs">
        <CardContent className="p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#0a66c2]" />
            <h2 className="text-base font-bold text-slate-900">
              Automatic LinkedIn Analytics is Coming Soon
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            LinkedIn requires special partner API approval to read member post impressions and views. We have submitted for this access. Once approved by LinkedIn, live post views and engagement will update here automatically.
          </p>

          <p className="text-xs text-slate-500 leading-relaxed">
            Posting and scheduling work normally. You can click <strong>View on LinkedIn</strong> below on any published post to see your live views and reactions directly on LinkedIn.
          </p>

          <div className="pt-2 flex items-center gap-3">
            <Link href="/compose">
              <Button size="sm" className="h-8.5 bg-[#0a66c2] hover:bg-[#004182] text-white text-xs font-bold gap-1.5 cursor-pointer">
                <span>Schedule a Post</span>
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
            <Link href="/calendar">
              <Button size="sm" variant="outline" className="h-8.5 text-xs font-semibold text-slate-700 border-slate-200 cursor-pointer">
                View Schedule
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* ─── Published Posts Feed ─────────────────────────────────────────────── */}
      <Card className="border-slate-200/80 shadow-2xs overflow-hidden">
        <CardHeader className="px-6 py-4 bg-slate-50/70 border-b border-slate-200/60 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span>Published Posts</span>
              <Badge variant="outline" className="text-[11px] font-bold text-slate-600">
                {publishedPosts.length}
              </Badge>
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Check live performance directly on LinkedIn.
            </p>
          </div>
        </CardHeader>

        <CardContent className="p-0 divide-y divide-slate-100">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading published posts...</div>
          ) : publishedPosts.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-xs text-slate-500">No published posts yet.</p>
              <Link href="/compose">
                <Button size="sm" variant="outline" className="text-xs text-[#0a66c2]">
                  Create your first post
                </Button>
              </Link>
            </div>
          ) : (
            publishedPosts.map((post) => {
              const account = Array.isArray(post.social_account)
                ? (post.social_account as any)[0]
                : post.social_account;

              const linkedInUrl = post.provider_post_id
                ? `https://www.linkedin.com/feed/update/${post.provider_post_id}`
                : "https://www.linkedin.com/in/me/recent-activity/all/";

              return (
                <div
                  key={post.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="space-y-1 flex-1 min-w-0 pr-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-bold text-slate-800">{account?.name || "LinkedIn Account"}</span>
                      <span>•</span>
                      <span>{post.published_at ? formatDate(post.published_at) : "Published"}</span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                        Live
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 font-medium line-clamp-2 leading-relaxed">
                      {post.content || "(Media Post)"}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <a
                      href={linkedInUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0a66c2] bg-blue-50/70 hover:bg-blue-100/70 transition-colors border border-blue-200/60"
                    >
                      <span>View on LinkedIn</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
