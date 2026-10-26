"use client";

import { useState } from "react";
import {
  ThumbsUp,
  MessageSquare,
  Repeat2,
  Send,
  Globe2,
  MoreHorizontal,
  FileText,
  Smartphone,
  Monitor,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { SocialAccount } from "@/types";
import { cn } from "@/lib/utils";

interface PostPreviewProps {
  content: string;
  account?: SocialAccount | null;
  mediaFiles?: Array<{ url: string; type: "image" | "video" | "document"; name?: string }>;
}

export function PostPreview({ content, account, mediaFiles = [] }: PostPreviewProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [currentSlide, setCurrentSlide] = useState(0);

  const authorName = account?.name || "Connected Account";
  const authorHeadline =
    account?.headline ||
    (account?.account_type === "organization"
      ? "LinkedIn Company Page"
      : "LinkedIn Personal Profile");
  const avatarUrl = account?.avatar_url || null;

  const shouldTruncate = !isExpanded && content.length > 140;
  const displayContent = shouldTruncate ? content.slice(0, 140) + "..." : content;

  const totalSlides = mediaFiles.length;
  const activeMedia = mediaFiles[currentSlide] || mediaFiles[0];

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev > 0 ? prev - 1 : totalSlides - 1));
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentSlide((prev) => (prev < totalSlides - 1 ? prev + 1 : 0));
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Device View Toggle */}
      <div className="flex items-center justify-between w-full max-w-lg mb-3 px-1">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live LinkedIn Preview</span>
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
          <button
            onClick={() => setViewMode("desktop")}
            className={cn(
              "p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer",
              viewMode === "desktop" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
            title="Desktop Feed Preview"
          >
            <Monitor className="h-3.5 w-3.5" />
            <span className="text-[11px]">Desktop</span>
          </button>
          <button
            onClick={() => setViewMode("mobile")}
            className={cn(
              "p-1.5 rounded-md text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer",
              viewMode === "mobile" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
            title="Mobile Feed Preview"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span className="text-[11px]">Mobile</span>
          </button>
        </div>
      </div>

      {/* LinkedIn Feed Card */}
      <div
        className={cn(
          "bg-white rounded-xl border border-slate-200 shadow-sm transition-all overflow-hidden text-left",
          viewMode === "desktop" ? "w-full max-w-lg" : "w-[360px]"
        )}
      >
        {/* Post Author Header */}
        <div className="p-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar
              src={avatarUrl}
              alt={authorName}
              fallback={authorName.slice(0, 2).toUpperCase()}
              className="h-12 w-12 rounded-full border border-slate-200"
            />
            <div>
              <h4 className="text-sm font-bold text-slate-900 leading-tight hover:underline cursor-pointer">
                {authorName}
              </h4>
              <p className="text-xs text-slate-500 line-clamp-1">{authorHeadline}</p>
              <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                <span>Just now</span>
                <span>•</span>
                <Globe2 className="h-3 w-3 text-slate-400 inline" />
              </div>
            </div>
          </div>
          <button className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100">
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>

        {/* Post Text Content */}
        <div className="px-4 pb-3">
          <div className="text-sm text-slate-900 whitespace-pre-line leading-relaxed font-sans select-text">
            {displayContent || (
              <span className="text-slate-300 italic">Your post commentary will appear here...</span>
            )}
          </div>
          {shouldTruncate && (
            <button
              onClick={() => setIsExpanded(true)}
              className="text-xs font-semibold text-slate-500 hover:text-[#0a66c2] hover:underline mt-1 cursor-pointer"
            >
              ...see more
            </button>
          )}
        </div>

        {/* Interactive Media / Carousel Preview */}
        {totalSlides > 0 && activeMedia && (
          <div className="relative w-full bg-slate-950 overflow-hidden border-t border-b border-slate-100 group">
            {activeMedia.type === "image" && (
              <div className="relative w-full max-h-[420px] overflow-hidden flex items-center justify-center bg-slate-950">
                <img
                  src={activeMedia.url}
                  alt={`Slide ${currentSlide + 1}`}
                  className="w-full h-auto max-h-[420px] object-contain transition-all duration-300"
                />
              </div>
            )}

            {activeMedia.type === "video" && (
              <div className="relative w-full aspect-video bg-black flex items-center justify-center">
                <video src={activeMedia.url} controls className="w-full h-full object-contain" />
              </div>
            )}

            {activeMedia.type === "document" && (
              <div className="p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 text-white rounded-none flex flex-col items-center justify-center text-center gap-3 min-h-[260px]">
                <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center shadow-inner">
                  <FileText className="h-8 w-8 text-blue-300" />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-100">{activeMedia.name || "Document Presentation"}</p>
                  <p className="text-xs text-blue-200 mt-1">LinkedIn Document Carousel (PDF)</p>
                </div>
              </div>
            )}

            {/* Interactive Carousel Left / Right Arrows */}
            {totalSlides > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-xs transition-all shadow-md cursor-pointer opacity-90 group-hover:opacity-100"
                  title="Previous Slide"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-xs transition-all shadow-md cursor-pointer opacity-90 group-hover:opacity-100"
                  title="Next Slide"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                {/* Slide Counter Badge */}
                <div className="absolute bottom-3 right-3 bg-black/70 text-white text-[11px] font-bold px-2.5 py-1 rounded-md backdrop-blur-xs shadow-sm">
                  {currentSlide + 1} / {totalSlides}
                </div>

                {/* Indicator Dots */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                  {mediaFiles.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentSlide(i)}
                      className={cn(
                        "h-1.5 rounded-full transition-all cursor-pointer",
                        i === currentSlide ? "w-5 bg-white shadow-sm" : "w-1.5 bg-white/40 hover:bg-white/70"
                      )}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Real Dynamic Metrics Bar (Zero Fake Counts) */}
        <div className="px-4 py-2 flex items-center justify-between text-xs text-slate-400 border-b border-slate-100">
          <div className="flex items-center gap-1.5 text-[11px]">
            <div className="flex -space-x-1">
              <span className="inline-flex h-4 w-4 rounded-full bg-[#0a66c2] text-white text-[9px] items-center justify-center font-bold">
                👍
              </span>
              <span className="inline-flex h-4 w-4 rounded-full bg-rose-500 text-white text-[9px] items-center justify-center font-bold">
                ❤️
              </span>
              <span className="inline-flex h-4 w-4 rounded-full bg-amber-500 text-white text-[9px] items-center justify-center font-bold">
                💡
              </span>
            </div>
            <span>Preview Mode</span>
          </div>
          <div className="flex items-center gap-3 text-slate-400 text-[11px]">
            <span>0 comments</span>
            <span>•</span>
            <span>0 reposts</span>
          </div>
        </div>

        {/* Post Actions Bar */}
        <div className="px-2 py-1 flex items-center justify-around text-slate-600">
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-slate-100 font-semibold text-xs transition-colors">
            <ThumbsUp className="h-4 w-4" />
            <span>Like</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-slate-100 font-semibold text-xs transition-colors">
            <MessageSquare className="h-4 w-4" />
            <span>Comment</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-slate-100 font-semibold text-xs transition-colors">
            <Repeat2 className="h-4 w-4" />
            <span>Repost</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-slate-100 font-semibold text-xs transition-colors">
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  );
}
