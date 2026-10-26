"use client";

import { useState } from "react";
import { PostAnalysisScore } from "@/types";
import { Sparkles, AlertTriangle, Zap, ArrowRight, Rocket, RefreshCw, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PostAnalyzerRadarProps {
  analysis: PostAnalysisScore | null;
  isAnalyzing?: boolean;
  onReanalyze?: () => void;
  onApplyHook: (hook: string) => void;
  onApplyImproved: (text: string) => void;
}

export function PostAnalyzerRadar({
  analysis,
  isAnalyzing = false,
  onReanalyze,
  onApplyHook,
  onApplyImproved,
}: PostAnalyzerRadarProps) {
  const [showFullImproved, setShowFullImproved] = useState(false);

  if (!analysis && !isAnalyzing) {
    return (
      <div className="p-6 rounded-2xl border border-slate-200 bg-white text-center space-y-2.5 shadow-sm">
        <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#0a66c2] flex items-center justify-center mx-auto">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </div>
        <h4 className="text-sm font-bold text-slate-800">Gemini Content Intelligence</h4>
        <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
          Type or paste your post commentary to get an honest, deep AI score on Hook Strength, Curiosity, Specificity, and Viral Potential.
        </p>
      </div>
    );
  }

  const overall = analysis?.overall_score || 0;

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-600 bg-emerald-50 border-emerald-300 ring-2 ring-emerald-100";
    if (score >= 75) return "text-blue-600 bg-blue-50 border-blue-200";
    if (score >= 60) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getBarColor = (score: number) => {
    if (score >= 90) return "bg-emerald-500";
    if (score >= 75) return "bg-blue-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-rose-500";
  };

  const dimensions = analysis
    ? [
        { label: "Hook Strength", value: analysis.hook_strength, desc: "Impact before the fold" },
        { label: "Curiosity & Tension", value: analysis.curiosity_tension, desc: "Open loop generation" },
        { label: "Specificity", value: analysis.specificity, desc: "Concrete data & steps" },
        { label: "Originality", value: analysis.originality, desc: "Human perspective vs AI cliché" },
        { label: "Readability", value: analysis.readability, desc: "Mobile scanning rhythm" },
        { label: "Professional Value", value: analysis.professional_value, desc: "Actionable takeaways" },
      ]
    : [];

  return (
    <div className="space-y-4">
      {/* Overall Score Header */}
      <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Content Quality Score
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200/80">
              <Sparkles className="h-3 w-3 text-[#0a66c2]" />
              <span>Gemini AI Engine</span>
            </span>
          </div>

          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <span>
              {isAnalyzing
                ? "Analyzing with AI..."
                : overall >= 90
                ? "Viral Ready (Top 1%)"
                : overall >= 75
                ? "High Potential"
                : overall >= 55
                ? "Moderate Impact"
                : "Needs Polish"}
            </span>
          </h3>

          {onReanalyze && (
            <button
              onClick={onReanalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 text-xs text-[#0a66c2] hover:text-[#004182] font-semibold cursor-pointer pt-0.5"
            >
              <RefreshCw className={cn("h-3 w-3", isAnalyzing && "animate-spin")} />
              <span>{isAnalyzing ? "Gemini is analyzing..." : "Re-analyze with AI"}</span>
            </button>
          )}
        </div>

        <div
          className={cn(
            "h-14 w-14 rounded-full border-2 flex items-center justify-center font-black text-xl shadow-inner shrink-0 transition-all",
            isAnalyzing ? "bg-blue-50 border-blue-300 text-blue-600 animate-pulse" : getScoreColor(overall)
          )}
        >
          {isAnalyzing ? <Loader2 className="h-6 w-6 animate-spin text-[#0a66c2]" /> : overall}
        </div>
      </div>

      {/* 6 Dimensions Progress Bars */}
      {dimensions.length > 0 && (
        <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Metric Breakdown
            </h4>
            <span className="text-[11px] text-slate-400">Evaluated by Gemini 2.5</span>
          </div>

          <div className="space-y-2.5">
            {dimensions.map((dim) => (
              <div key={dim.label} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700">{dim.label}</span>
                  <span className="font-bold text-slate-900">{dim.value}/100</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      getBarColor(dim.value)
                    )}
                    style={{ width: `${dim.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optimization Diagnostics (Honest AI Critique) */}
      {analysis && analysis.problems.length > 0 && (
        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/70 shadow-sm space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Optimization Diagnostics</span>
          </div>
          <ul className="space-y-2 text-xs text-amber-950 leading-relaxed">
            {analysis.problems.map((prob, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-600 font-black">•</span>
                <span>{prob}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* High-Converting Alternative Hooks */}
      {analysis && analysis.better_hooks && analysis.better_hooks.length > 0 && (
        <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/50 shadow-sm space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900">
            <Zap className="h-4 w-4 text-purple-600" />
            <span>High-Performing Alternative Hooks (95+ Rated)</span>
          </div>
          <div className="space-y-2">
            {analysis.better_hooks.map((hook, idx) => (
              <div
                key={idx}
                className="p-3 bg-white rounded-xl border border-purple-100 text-xs text-slate-800 flex items-center justify-between gap-3 group hover:border-purple-300 transition-all shadow-2xs"
              >
                <span className="italic font-medium leading-snug line-clamp-2">{hook}</span>
                <Button
                  size="sm"
                  variant="subtle"
                  onClick={() => onApplyHook(hook)}
                  className="h-7 text-[11px] shrink-0 gap-1 bg-purple-50 text-purple-700 hover:bg-purple-100 font-bold cursor-pointer"
                >
                  <span>Apply Hook</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI-Optimized 95+ Version Preview */}
      {analysis && analysis.improved_version && (
        <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <Rocket className="h-4 w-4 text-emerald-600" />
              <span>Viral-Ready 95+ Full Draft</span>
            </div>
            <Button
              size="sm"
              onClick={() => onApplyImproved(analysis.improved_version)}
              className="h-7 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white gap-1 cursor-pointer shadow-2xs"
            >
              <span>Apply 95+ Post</span>
              <ArrowRight className="h-3 w-3" />
            </Button>
          </div>

          <div className="p-3 bg-white rounded-xl border border-emerald-100 text-xs text-slate-700 leading-relaxed space-y-2">
            <p className={cn("text-xs text-slate-700 whitespace-pre-line", !showFullImproved && "line-clamp-4")}>
              {analysis.improved_version}
            </p>
            <button
              onClick={() => setShowFullImproved(!showFullImproved)}
              className="text-[11px] text-emerald-700 hover:underline font-bold flex items-center gap-0.5 cursor-pointer"
            >
              <span>{showFullImproved ? "Show less" : "Read full improved draft"}</span>
              {showFullImproved ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
