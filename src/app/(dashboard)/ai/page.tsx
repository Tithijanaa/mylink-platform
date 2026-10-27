"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  RefreshCw,
  RotateCcw,
  ThumbsUp,
  MessageSquare,
  Repeat2,
  Send,
  Globe2,
  MoreHorizontal,
  Flame,
  FileText,
  ListOrdered,
  HelpCircle,
  User,
  Zap,
  Briefcase,
  Coffee,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { stripMarkdownForLinkedIn, cn } from "@/lib/utils";
import { UpgradeToProModal } from "@/components/billing/upgrade-modal";

const formats = [
  { id: "Hook-Story-CTA", label: "Hook-Story-CTA", icon: FileText },
  { id: "Listicle", label: "Listicle", icon: ListOrdered },
  { id: "Hot Take", label: "Hot Take", icon: Flame },
  { id: "How-To Guide", label: "How-To Guide", icon: HelpCircle },
  { id: "Personal Story", label: "Personal Story", icon: User },
];

const tones = [
  { id: "Professional", label: "Professional", icon: Briefcase },
  { id: "Casual", label: "Casual", icon: Coffee },
  { id: "Bold", label: "Bold", icon: Zap },
];

export default function AIStudioPage() {
  const router = useRouter();
  const supabase = createClient();

  const [topicPrompt, setTopicPrompt] = useState("");
  const [selectedFormat, setSelectedFormat] = useState("Hook-Story-CTA");
  const [selectedTone, setSelectedTone] = useState("Bold");

  const [generatedOutput, setGeneratedOutput] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [tips, setTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Billing and Quota State
  const [billing, setBilling] = useState<{
    plan: "free" | "pro";
    creditsRemaining: number;
    aiCreditsUsed: number;
    aiCreditsLimit: number;
    canGenerateAI: boolean;
  }>({
    plan: "free",
    creditsRemaining: 10,
    aiCreditsUsed: 0,
    aiCreditsLimit: 10,
    canGenerateAI: true,
  });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isReviewer, setIsReviewer] = useState(false);

  // Author details for realistic preview
  const [authorName, setAuthorName] = useState("Your Name");
  const [authorHeadline, setAuthorHeadline] = useState("Marketing Manager | Helping brands grow on LinkedIn");
  const [authorAvatar, setAuthorAvatar] = useState<string | null>(null);

  useEffect(() => {
    async function loadAccountDetails() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const fullName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Your Name";
        setAuthorName(fullName.replace("undefined", "").trim() || "Your Name");

        // Check if current session is reviewer
        fetch("/api/auth/reviewer-check")
          .then((r) => r.json())
          .then((rev) => {
            if (rev?.isReviewer) setIsReviewer(true);
          })
          .catch(() => {});

        // Try to fetch connected social account for authentic headline and avatar
        const { data: accounts } = await supabase
          .from("social_accounts")
          .select("name, headline, avatar_url")
          .limit(1);

        if (accounts && accounts[0]) {
          if (accounts[0].name) setAuthorName(accounts[0].name.replace("undefined", "").trim());
          if (accounts[0].headline) setAuthorHeadline(accounts[0].headline);
          setAuthorAvatar(accounts[0].avatar_url || "/nexus-logo.svg");
        } else {
          setAuthorAvatar("/nexus-logo.svg");
        }

        // Fetch live billing & credit quota
        try {
          const bRes = await fetch("/api/billing/status");
          if (bRes.ok) {
            const bData = await bRes.json();
            setBilling(bData);
          }
        } catch (e) {
          console.warn("Could not load billing status:", e);
        }
      }
    }
    loadAccountDetails();


    const handleBillingRefresh = () => {
      fetch("/api/billing/status")
        .then((r) => r.json())
        .then((b) => b && setBilling(b))
        .catch(() => {});
    };

    window.addEventListener("billing:refresh", handleBillingRefresh);
    window.addEventListener("focus", handleBillingRefresh);

    return () => {
      window.removeEventListener("billing:refresh", handleBillingRefresh);
      window.removeEventListener("focus", handleBillingRefresh);
    };
  }, [supabase]);

  const handleGenerate = async (customPrompt?: string) => {
    // Reviewer Sandbox: Tap Generate immediately showcases the ₹299/mo Pro Upgrade popup
    if (isReviewer) {
      setShowUpgradeModal(true);
      return;
    }

    const p = (customPrompt || topicPrompt).trim();
    if (!p) return;

    if (billing.plan === "free" && billing.creditsRemaining <= 0) {
      setShowUpgradeModal(true);
      return;
    }


    setLoading(true);

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: p,
          format: selectedFormat,
          tone: selectedTone,
        }),
      });

      if (res.status === 403) {
        setShowUpgradeModal(true);
        return;
      }

      const data = await res.json();
      if (data.result) {
        const cleanText = stripMarkdownForLinkedIn(data.result);
        setGeneratedOutput(cleanText);
        setWordCount(data.word_count || cleanText.split(/\s+/).filter(Boolean).length);
        setTips(data.tips && data.tips.length > 0 ? data.tips : [
          "The hook is optimized under 140 characters to maximize clicks before the '...see more' fold.",
          "Short 1-2 sentence paragraphs create high mobile readability and whitespace.",
          "The closing question encourages active discussion and boosts algorithmic reach.",
        ]);

        // Immediately update credit balance in real-time
        if (data.credits) {
          setBilling((prev) => ({
            ...prev,
            ...data.credits,
          }));
        } else {
          fetch("/api/billing/status")
            .then((r) => r.json())
            .then((b) => b && setBilling(b))
            .catch(() => {});
        }

        // Broadcast event so Header credit meter and badges update instantly
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("billing:refresh"));
        }
      }
    } catch (e) {
      console.error("Generation error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!generatedOutput) return;
    navigator.clipboard.writeText(generatedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenInComposer = () => {
    router.push(`/compose?prompt=${encodeURIComponent(generatedOutput)}`);
  };

  const handleNewTopic = () => {
    setTopicPrompt("");
    setGeneratedOutput("");
    setTips([]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {isReviewer && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-amber-200/60 text-amber-800">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-amber-950">
                Razorpay Compliance Sandbox Active
              </p>
              <p className="text-[11px] text-amber-800">
                Live Gemini AI generation is sandboxed with structured showcase samples to preserve operational API quotas.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowUpgradeModal(true)}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
          >
            Inspect ₹299/mo Plan
          </button>
        </div>
      )}

      {/* Hero Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Free LinkedIn Post Generator
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md">
            Type a topic, pick a format and tone, and get a ready-to-post LinkedIn post in seconds. No robotic jargon.
          </p>

          <div className="pt-2">
            {billing.plan === "pro" ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 bg-gradient-to-r from-emerald-50 to-teal-50 px-3 py-1 rounded-full border border-emerald-300 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 fill-emerald-500 text-emerald-600" />
                <span>Pro Member · Unlimited AI Studio</span>
              </span>
            ) : (
              <div className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl bg-gradient-to-r from-amber-50 via-yellow-50/60 to-white border border-yellow-300/80 shadow-2xs flex-wrap sm:flex-nowrap">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                    <Zap className="h-4 w-4 text-amber-600 fill-amber-500" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-black text-amber-950">
                      <span>{billing.creditsRemaining} of {billing.aiCreditsLimit} Free Credits Left</span>
                      <span className="text-[10px] font-semibold text-amber-700 bg-amber-200/60 px-1.5 py-0.2 rounded">
                        {billing.aiCreditsUsed} used
                      </span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="w-36 sm:w-48 h-2 bg-amber-200/60 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 transition-all duration-300 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(8, (billing.aiCreditsUsed / billing.aiCreditsLimit) * 100))}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowUpgradeModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-500 hover:via-yellow-400 hover:to-amber-600 text-slate-950 font-black text-xs shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-1.5 cursor-pointer border border-yellow-300"
                >
                  <Sparkles className="h-3.5 w-3.5 fill-slate-950 text-slate-950" />
                  <span>Upgrade to Pro (₹299/mo) →</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* How It Works Steps Card */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 sm:min-w-[240px] space-y-2.5 text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">How It Works</span>
          <div className="flex items-center gap-2.5 text-slate-700 font-medium">
            <span className="h-5 w-5 rounded-full bg-[#0a66c2] text-white flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
            <span>Enter your topic or idea</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-700 font-medium">
            <span className="h-5 w-5 rounded-full bg-[#0a66c2] text-white flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
            <span>Pick a post format and tone</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-700 font-medium">
            <span className="h-5 w-5 rounded-full bg-[#0a66c2] text-white flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
            <span>Get a ready-to-post LinkedIn post</span>
          </div>
        </div>
      </div>

      {/* Main Generator Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 space-y-6">
        {/* Topic Input Area */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              What do you want to post about?
            </label>
            <span className="text-xs text-slate-400 font-medium">
              {topicPrompt.length}/800
            </span>
          </div>

          <Textarea
            value={topicPrompt}
            onChange={(e) => setTopicPrompt(e.target.value.slice(0, 800))}
            placeholder="e.g. linkedin automatic posting if you want use it for free dm me around 100 words"
            rows={4}
            className="text-sm resize-none rounded-xl border-slate-200 focus-visible:ring-1 focus-visible:ring-[#0a66c2]"
          />
        </div>

        {/* Post Format Selector */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold text-slate-600">Post format</label>
          <div className="flex flex-wrap gap-2">
            {formats.map((fmt) => {
              const Icon = fmt.icon;
              const isSelected = selectedFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setSelectedFormat(fmt.id)}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border",
                    isSelected
                      ? "bg-[#0a66c2] text-white border-[#0a66c2] shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  <Icon className={cn("h-3.5 w-3.5", isSelected ? "text-white" : "text-slate-500")} />
                  <span>{fmt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tone Selector */}
        <div className="space-y-2.5">
          <label className="text-xs font-bold text-slate-600">Tone</label>
          <div className="flex flex-wrap gap-2">
            {tones.map((t) => {
              const Icon = t.icon;
              const isSelected = selectedTone === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTone(t.id)}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border",
                    isSelected
                      ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  <Icon className={cn("h-3.5 w-3.5", isSelected ? "text-white" : "text-slate-500")} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit Button */}
        <div>
          <Button
            onClick={() => handleGenerate()}
            disabled={loading || (!isReviewer && !topicPrompt.trim())}
            className="w-full bg-[#0a66c2] hover:bg-[#004182] text-white font-bold h-12 text-sm rounded-xl shadow-md gap-2 transition-all cursor-pointer"
          >

            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Ghostwriting complete post...</span>
              </>
            ) : (
              <>
                <span>Generate LinkedIn Post</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Generated Post Result Card (Exact Postiv AI Structure) */}
      {generatedOutput && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 sm:p-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-base font-black text-slate-900">Your LinkedIn Post</h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                <span>Saved as Draft in Posts & Queue</span>
              </span>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md self-start sm:self-auto">
              {wordCount} words
            </span>
          </div>

          {/* Authentic LinkedIn Feed Preview Card */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs p-5 sm:p-6 space-y-4">
            {/* Author Profile Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar src={authorAvatar} fallback={authorName} className="h-12 w-12 border border-slate-200" />
                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold text-slate-900 leading-none hover:text-[#0a66c2] hover:underline cursor-pointer">
                    {authorName}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-1 max-w-sm">
                    {authorHeadline}
                  </p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <span>Just now</span>
                    <span>•</span>
                    <Globe2 className="h-3 w-3" />
                  </p>
                </div>
              </div>
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </div>

            {/* Generated Post Text Content */}
            <div className="text-sm text-slate-900 whitespace-pre-line leading-relaxed font-sans pt-1">
              {generatedOutput}
            </div>

            {/* Social Engagement Actions Mockup */}
            <div className="border-t border-slate-100 pt-3 mt-4 flex items-center justify-between text-slate-500 text-xs font-semibold">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer transition-colors">
                <ThumbsUp className="h-4 w-4" />
                <span>Like</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer transition-colors">
                <MessageSquare className="h-4 w-4" />
                <span>Comment</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer transition-colors">
                <Repeat2 className="h-4 w-4" />
                <span>Repost</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-slate-50 cursor-pointer transition-colors">
                <Send className="h-4 w-4" />
                <span>Send</span>
              </div>
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              onClick={handleOpenInComposer}
              className="bg-[#0a66c2] hover:bg-[#004182] text-white font-bold text-xs h-10 px-5 gap-2 rounded-xl shadow-xs cursor-pointer"
            >
              <span>Edit and schedule this post</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>

            <Button
              variant="outline"
              onClick={handleCopy}
              className="text-xs font-bold h-10 px-4 rounded-xl gap-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied to Clipboard" : "Copy Post"}</span>
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push("/posts")}
              className="text-xs font-bold h-10 px-4 rounded-xl gap-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-[#0a66c2]" />
              <span>View in Posts & Queue</span>
            </Button>

            <Button
              variant="outline"
              onClick={() => handleGenerate()}
              disabled={loading}
              className="text-xs font-bold h-10 px-4 rounded-xl gap-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
              <span>Regenerate</span>
            </Button>

            <Button
              variant="ghost"
              onClick={handleNewTopic}
              className="text-xs font-bold h-10 px-3 rounded-xl gap-1.5 text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Topic</span>
            </Button>
          </div>

          {/* TIPS FOR THIS POST BOX (Matching Postiv AI) */}
          {tips.length > 0 && (
            <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 p-5 space-y-2.5">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#0a66c2]">
                TIPS FOR THIS POST
              </span>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#0a66c2] font-black shrink-0">•</span>
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Upgrade to Pro Modal */}
      <UpgradeToProModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        triggerReason="credits"
        onSuccess={() => {
          fetch("/api/billing/status")
            .then((r) => r.json())
            .then((b) => b && setBilling(b))
            .catch(() => {});
        }}
      />
    </div>
  );
}
