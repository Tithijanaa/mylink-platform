"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Image as ImageIcon,
  Video,
  FileText,
  Calendar,
  Send,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  Clock,
  Trash2,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { PostPreview } from "@/components/composer/post-preview";
import { PostAnalyzerRadar } from "@/components/composer/post-analyzer-radar";
import { analyzePostContent } from "@/lib/ai/post-analyzer";
import { createClient } from "@/lib/supabase/client";
import { SocialAccount, PostAnalysisScore } from "@/types";
import { stripMarkdownForLinkedIn, cn } from "@/lib/utils";

export default function ComposePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  // Clean initial content
  const initialPrompt = searchParams.get("prompt") || "";
  const initialPostId = searchParams.get("id");
  const [editingPostId, setEditingPostId] = useState<string | null>(initialPostId);
  const [content, setContent] = useState(stripMarkdownForLinkedIn(initialPrompt));
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [selectedAccount, setSelectedAccount] = useState<SocialAccount | null>(null);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>("");
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  // Multi-media carousel upload state
  const [mediaFiles, setMediaFiles] = useState<
    Array<{ url: string; file?: File; type: "image" | "video" | "document"; name: string; storage_path?: string }>
  >([]);

  const [analysis, setAnalysis] = useState<PostAnalysisScore | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Scheduling Modal State
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDateTime, setScheduleDateTime] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load accounts and active workspace
  useEffect(() => {
    async function loadData() {
      setLoadingAccounts(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoadingAccounts(false);
        return;
      }

      try {
        const { data: member } = await supabase
          .from("workspace_members")
          .select("workspace_id")
          .eq("user_id", user.id);

        const wsIds = member?.map((m: any) => m.workspace_id) || [];
        let fetchedAccounts: SocialAccount[] = [];

        const SAFE_FIELDS = "id, workspace_id, provider, account_type, provider_account_id, name, username, avatar_url, headline, status, scopes, expires_at, created_at, updated_at";

        if (wsIds.length > 0) {
          setActiveWorkspaceId(wsIds[0]);
          const { data: accs } = await supabase
            .from("social_accounts")
            .select(SAFE_FIELDS)
            .in("workspace_id", wsIds);
          if (accs) fetchedAccounts = accs as any;
        }

        if (fetchedAccounts.length === 0) {
          const { data: allAccs } = await supabase.from("social_accounts").select(SAFE_FIELDS);
          if (allAccs) fetchedAccounts = allAccs as any;
        }

        if (fetchedAccounts.length > 0) {
          const cleaned = fetchedAccounts.map((acc) => ({
            ...acc,
            name: acc.name ? acc.name.replace("undefined", "").trim() || "Account" : "Account",
          }));
          setAccounts(cleaned);

          const queryAccId = searchParams.get("account");
          const matched = queryAccId ? cleaned.find((a) => a.id === queryAccId) : null;
          const chosen = matched || cleaned[0];

          setSelectedAccountId(chosen.id);
          setSelectedAccount(chosen);
          if (chosen.workspace_id) setActiveWorkspaceId(chosen.workspace_id);
        }
      } catch (err) {
        console.error("Error loading composer accounts:", err);
      } finally {
        setLoadingAccounts(false);
      }
    }
    loadData();
  }, [supabase, searchParams]);

  // Sync content if prompt query parameter updates or id is provided
  useEffect(() => {
    const prompt = searchParams.get("prompt");
    const postId = searchParams.get("id");

    if (postId) {
      setEditingPostId(postId);
      fetch(`/api/posts/${postId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data?.post) {
            setContent(stripMarkdownForLinkedIn(data.post.content || ""));
            if (data.post.social_account_id) {
              setSelectedAccountId(data.post.social_account_id);
              const matched = accounts.find((a) => a.id === data.post.social_account_id);
              if (matched) setSelectedAccount(matched);
            }
            if (data.post.workspace_id) {
              setActiveWorkspaceId(data.post.workspace_id);
            }
          }
        })
        .catch((e) => console.error("Error loading post to edit:", e));
    } else if (prompt) {
      setContent(stripMarkdownForLinkedIn(prompt));
    }
  }, [searchParams, accounts]);

  // Execute Gemini AI analysis
  const runAIAnalysis = async (textToAnalyze: string) => {
    if (!textToAnalyze.trim() || textToAnalyze.trim().length < 15) {
      return;
    }
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: textToAnalyze }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.analysis) {
          setAnalysis(data.analysis);
        }
      }
    } catch (err) {
      console.warn("AI analysis fetch notice:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReanalyze = () => {
    if (content.trim()) {
      runAIAnalysis(content);
    }
  };

  // Real-time Baseline Heuristic + Debounced Deep Gemini AI Analysis
  useEffect(() => {
    const trimmed = content.trim();
    if (!trimmed) {
      setAnalysis(null);
      setIsAnalyzing(false);
      return;
    }

    // Set immediate instant baseline so UI never flickers
    setAnalysis((prev) => prev || analyzePostContent(trimmed));

    // Debounce deep Gemini AI evaluation (triggers automatically on paste or typing pause)
    const timer = setTimeout(() => {
      runAIAnalysis(trimmed);
    }, 800);

    return () => clearTimeout(timer);
  }, [content]);

  // Auto-clean markdown on paste (removes raw **bold**, __bold__, and -- dashes)
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData("text/plain");
    if (pastedText && (pastedText.includes("**") || pastedText.includes("__") || pastedText.includes("###") || pastedText.includes("--"))) {
      e.preventDefault();
      const cleaned = stripMarkdownForLinkedIn(pastedText);
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newContent = content.substring(0, start) + cleaned + content.substring(end);
      setContent(newContent);
      setStatusNotice({ type: "success", text: "Markdown formatting cleaned automatically!" });
    }
  };

  const handleCleanFormatting = () => {
    const cleaned = stripMarkdownForLinkedIn(content);
    setContent(cleaned);
    setStatusNotice({ type: "success", text: "Post formatted cleanly for LinkedIn!" });
  };

  const handleAccountChange = (id: string) => {
    setSelectedAccountId(id);
    const acc = accounts.find((a) => a.id === id) || null;
    setSelectedAccount(acc);
    if (acc?.workspace_id) setActiveWorkspaceId(acc.workspace_id);
  };

  // Handle Media File Selection
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles: typeof mediaFiles = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      let type: "image" | "video" | "document" = "image";
      if (file.type.startsWith("video/")) type = "video";
      else if (file.type === "application/pdf") type = "document";

      const url = URL.createObjectURL(file);
      newFiles.push({ url, file, type, name: file.name });
    }

    setMediaFiles((prev) => [...prev, ...newFiles]);
  };

  const removeMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Upload Media to Supabase Storage Bucket
  const uploadMediaToStorage = async (): Promise<Array<{ storage_path: string; media_type: string; mime_type: string }>> => {
    const uploaded = [];
    for (const item of mediaFiles) {
      if (item.file && activeWorkspaceId) {
        const fileExt = item.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${activeWorkspaceId}/${fileName}`;

        const { error: uploadErr } = await supabase.storage.from("media").upload(filePath, item.file);
        if (!uploadErr) {
          uploaded.push({
            storage_path: filePath,
            media_type: item.type,
            mime_type: item.file.type,
          });
        }
      }
    }
    return uploaded;
  };

  // Action: Save as Draft
  const handleSaveDraft = async () => {
    if (!content.trim() && mediaFiles.length === 0) return;
    setIsSaving(true);
    setStatusNotice(null);

    try {
      const uploadedMedia = await uploadMediaToStorage();
      const cleanContent = stripMarkdownForLinkedIn(content);

      if (editingPostId) {
        const res = await fetch(`/api/posts/${editingPostId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            social_account_id: selectedAccountId || null,
            content: cleanContent,
            status: "draft",
          }),
        });

        if (!res.ok) throw new Error("Failed to update draft");
        setStatusNotice({ type: "success", text: "Draft updated successfully!" });
      } else {
        const res = await fetch("/api/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspace_id: activeWorkspaceId,
            social_account_id: selectedAccountId || null,
            content: cleanContent,
            status: "draft",
            media: uploadedMedia,
          }),
        });

        if (!res.ok) throw new Error("Failed to save draft");
        const data = await res.json();
        if (data.post?.id) setEditingPostId(data.post.id);
        setStatusNotice({ type: "success", text: "Post saved as draft successfully!" });
      }
    } catch (err: any) {
      setStatusNotice({ type: "error", text: err.message || "Failed to save draft." });
    } finally {
      setIsSaving(false);
    }
  };

  // Action: Schedule Post
  const handleSchedulePost = async () => {
    if (!scheduleDateTime) {
      setStatusNotice({ type: "error", text: "Please select a scheduled date and time." });
      return;
    }
    setIsSaving(true);
    setStatusNotice(null);

    try {
      const uploadedMedia = await uploadMediaToStorage();
      const cleanContent = stripMarkdownForLinkedIn(content);

      if (editingPostId) {
        const res = await fetch(`/api/posts/${editingPostId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            social_account_id: selectedAccountId || null,
            content: cleanContent,
            status: "scheduled",
            scheduled_at: scheduleDateTime,
          }),
        });

        if (!res.ok) throw new Error("Failed to schedule post");
      } else {
        const res = await fetch("/api/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspace_id: activeWorkspaceId,
            social_account_id: selectedAccountId || null,
            content: cleanContent,
            status: "scheduled",
            scheduled_at: scheduleDateTime,
            media: uploadedMedia,
          }),
        });

        if (!res.ok) throw new Error("Failed to schedule post");
      }

      setShowScheduleModal(false);
      setStatusNotice({ type: "success", text: "Post scheduled successfully!" });
      router.push("/calendar");
    } catch (err: any) {
      setStatusNotice({ type: "error", text: err.message || "Failed to schedule post." });
    } finally {
      setIsSaving(false);
    }
  };

  // Action: Publish Now
  const handlePublishNow = async () => {
    if (!selectedAccountId) {
      setStatusNotice({ type: "error", text: "Please connect and select a LinkedIn account to publish." });
      return;
    }
    if (!content.trim() && mediaFiles.length === 0) {
      setStatusNotice({ type: "error", text: "Post content cannot be empty." });
      return;
    }
    setIsPublishing(true);
    setStatusNotice(null);

    try {
      const uploadedMedia = await uploadMediaToStorage();
      const cleanContent = stripMarkdownForLinkedIn(content);
      let targetPostId = editingPostId;

      if (editingPostId) {
        // Update existing draft before publishing
        const updateRes = await fetch(`/api/posts/${editingPostId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            social_account_id: selectedAccountId,
            content: cleanContent,
          }),
        });
        if (!updateRes.ok) throw new Error("Failed to update post before publishing");
      } else {
        // 1. Create post
        const createRes = await fetch("/api/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspace_id: activeWorkspaceId,
            social_account_id: selectedAccountId,
            content: cleanContent,
            status: "draft",
            media: uploadedMedia,
          }),
        });
        const createData = await createRes.json();
        if (!createRes.ok) throw new Error(createData.error || "Failed to initialize post");
        targetPostId = createData.post.id;
      }

      // 2. Publish post
      const pubRes = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ post_id: targetPostId }),
      });
      const pubData = await pubRes.json();
      if (!pubRes.ok) throw new Error(pubData.error || "Failed to publish post to LinkedIn");

      setStatusNotice({ type: "success", text: `Post published successfully to ${selectedAccount?.name || "LinkedIn"}!` });
      setTimeout(() => router.push("/posts"), 1200);
    } catch (err: any) {
      setStatusNotice({ type: "error", text: err.message || "Publishing failed." });
    } finally {
      setIsPublishing(false);
    }
  };

  const charCount = content.length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const hasMarkdownStars = content.includes("**") || content.includes("__") || content.includes("--");

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header & Target Account Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Post Composer & Scheduler</h1>
            {editingPostId && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full">
                Editing Draft
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs text-slate-500">Draft, attach media, preview, and schedule posts across all your LinkedIn accounts.</p>
            {editingPostId && (
              <button
                type="button"
                onClick={() => {
                  setEditingPostId(null);
                  setContent("");
                  router.push("/compose");
                }}
                className="text-[11px] text-[#0a66c2] hover:underline font-semibold cursor-pointer"
              >
                + New Blank Post
              </button>
            )}
          </div>
        </div>

        {/* Target Account Selector Badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Posting to:</span>
          {accounts.length > 0 ? (
            <div className="relative flex items-center bg-white border border-slate-300 rounded-xl p-1 shadow-xs hover:border-slate-400">
              <Avatar
                src={selectedAccount?.avatar_url}
                alt={selectedAccount?.name || "Account"}
                fallback={selectedAccount?.name ? selectedAccount.name.slice(0, 2).toUpperCase() : "LI"}
                className="h-7 w-7 rounded-lg mr-2"
              />
              <select
                value={selectedAccountId}
                onChange={(e) => handleAccountChange(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-900 pr-6 pl-1 py-1 focus:outline-none cursor-pointer"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} — {acc.account_type === "organization" ? "Company Page" : "Personal Profile"}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => router.push("/accounts")}
              className="text-xs text-[#0a66c2] border-[#0a66c2] font-bold"
            >
              + Connect LinkedIn Account
            </Button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {statusNotice && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs border ${
            statusNotice.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusNotice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <span>{statusNotice.text}</span>
          </div>
          <button onClick={() => setStatusNotice(null)} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 2-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Post Commentary Editor (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            
            {/* Editor Top Bar */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Post Commentary
              </span>

              {hasMarkdownStars && (
                <button
                  type="button"
                  onClick={handleCleanFormatting}
                  className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-bold border border-amber-200 flex items-center gap-1 transition-colors"
                  title="Remove ** markdown asterisks and -- double dashes"
                >
                  <Wand2 className="h-3 w-3 text-amber-600" />
                  <span>Clean Formatting</span>
                </button>
              )}
            </div>

            {/* Content Textarea */}
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onPaste={handlePaste}
              placeholder="Write your LinkedIn post commentary here..."
              className="min-h-[300px] text-base p-3 border-0 focus-visible:ring-0 focus-visible:outline-none resize-y leading-relaxed"
            />

            {/* Media Carousel Preview Row */}
            {mediaFiles.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>Attached Media ({mediaFiles.length} item{mediaFiles.length !== 1 ? "s" : ""}):</span>
                  <span className="text-[11px] text-slate-400 font-normal">Test sliding left/right in the live preview</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {mediaFiles.map((m, idx) => (
                    <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-200 h-20 w-24 bg-slate-100 flex items-center justify-center shadow-xs">
                      {m.type === "image" ? (
                        <img src={m.url} alt={`Slide ${idx + 1}`} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-[10px] font-bold text-slate-600 px-1 text-center truncate">{m.name}</span>
                      )}
                      <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] font-bold px-1.5 rounded">
                        #{idx + 1}
                      </span>
                      <button
                        onClick={() => removeMedia(idx)}
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove slide"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Editor Footer Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  multiple
                  accept="image/*,video/mp4,application/pdf"
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5 text-xs text-slate-700 font-semibold"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-slate-500" />
                  <span>Images / Carousel</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5 text-xs text-slate-700 font-semibold"
                >
                  <FileText className="h-3.5 w-3.5 text-slate-500" />
                  <span>PDF Document</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5 text-xs text-slate-700 font-semibold"
                >
                  <Video className="h-3.5 w-3.5 text-slate-500" />
                  <span>Video</span>
                </Button>
              </div>

              {/* Character & Word Count */}
              <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                <span>{wordCount} words</span>
                <span>•</span>
                <span className={charCount > 3000 ? "text-red-600 font-bold" : ""}>{charCount} / 3,000 chars</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="gap-1.5 text-xs font-semibold"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isSaving ? "Saving..." : "Save Draft"}</span>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowScheduleModal(true)}
                  disabled={isSaving || isPublishing}
                  className="gap-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Schedule</span>
                </Button>

                <Button
                  type="button"
                  onClick={handlePublishNow}
                  disabled={isPublishing || (!content.trim() && mediaFiles.length === 0)}
                  className="gap-1.5 text-xs font-bold bg-[#0a66c2] hover:bg-[#004182] shadow-xs text-white"
                >
                  {isPublishing ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Publishing to LinkedIn...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Publish Now</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Real-time Content Intelligence Radar */}
          <PostAnalyzerRadar
            analysis={analysis}
            isAnalyzing={isAnalyzing}
            onReanalyze={handleReanalyze}
            onApplyHook={(newHook) => {
              const lines = content.split("\n");
              lines[0] = stripMarkdownForLinkedIn(newHook);
              setContent(lines.join("\n"));
            }}
            onApplyImproved={(improved) => setContent(stripMarkdownForLinkedIn(improved))}
          />
        </div>

        {/* Right Column: Live Feed Simulation with Interactive Carousel (5 Cols) */}
        <div className="lg:col-span-5 sticky top-24">
          <PostPreview content={content} account={selectedAccount} mediaFiles={mediaFiles} />
        </div>
      </div>

      {/* Schedule Picker Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#0a66c2]" />
                <span>Schedule LinkedIn Post</span>
              </h3>
              <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Select Date & Time</label>
              <input
                type="datetime-local"
                value={scheduleDateTime}
                onChange={(e) => setScheduleDateTime(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#0a66c2]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button size="sm" variant="ghost" onClick={() => setShowScheduleModal(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSchedulePost} disabled={!scheduleDateTime || isSaving}>
                {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Confirm Schedule"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
