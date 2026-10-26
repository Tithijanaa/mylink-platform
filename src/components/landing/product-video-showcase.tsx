"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Play, Pause, Volume2, VolumeX, ArrowRight, Maximize, Minimize } from "lucide-react";

export function ProductVideoShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [grainUrl, setGrainUrl] = useState<string | null>(null);

  // Generate exact paper-poster grain texture matching the footer
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 160;
      canvas.height = 160;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = ctx.createImageData(160, 160);
      let seed = 911;
      const rng = () => {
        seed = (seed + 0x6d2b79f5) >>> 0;
        let t = seed;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };

      for (let i = 0; i < img.data.length; i += 4) {
        const val = rng() < 0.5 ? 0 : 255;
        img.data[i] = val;
        img.data[i + 1] = val;
        img.data[i + 2] = val;
        img.data[i + 3] = Math.floor(rng() * 46); // Exact grain density from footer
      }

      ctx.putImageData(img, 0, 0);
      setGrainUrl(canvas.toDataURL());
    } catch {
      // Graceful fallback
    }
  }, []);

  // Listen to fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const toggleMute = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration || 0);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!videoRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    videoRef.current.currentTime = percentage * duration;
    setCurrentTime(percentage * duration);
  };

  const formatTime = (secs: number) => {
    if (!Number.isFinite(secs) || secs < 0) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <section
      id="demo"
      className="relative w-full bg-[#1a7ff0] text-white py-20 sm:py-28 overflow-hidden select-none"
    >
      {/* ─── Tactile Paper Grain Texture Pattern (Exact Footer Match) ─────────── */}
      {grainUrl && (
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            backgroundImage: `url(${grainUrl})`,
            backgroundRepeat: "repeat",
            opacity: 0.48,
            mixBlendMode: "overlay",
          }}
          aria-hidden="true"
        />
      )}

      {/* Subtle Lighting Depth Gradient Overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 15%, rgba(255, 255, 255, 0.15) 0%, rgba(0, 16, 51, 0.14) 100%)",
        }}
        aria-hidden="true"
      />

      {/* ─── Content Container ────────────────────────────────────────────────── */}
      <div className="relative z-10 mx-auto max-w-5xl px-6 sm:px-8">
        {/* Minimal Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-white/20 text-white backdrop-blur-sm border border-white/30 shadow-xs">
            <span>Product Walkthrough</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            See mylink in action
          </h2>

          <p className="text-sm sm:text-base text-white/90 font-medium">
            Fast LinkedIn post writing, accurate live preview, and automated scheduling.
          </p>
        </div>

        {/* Video Player Container */}
        <div className="relative rounded-2xl sm:rounded-3xl bg-slate-950/25 p-2 sm:p-3.5 backdrop-blur-md border border-white/25 shadow-2xl max-w-4xl mx-auto">
          <div
            ref={containerRef}
            className="group relative rounded-xl sm:rounded-2xl overflow-hidden bg-slate-950 shadow-inner"
          >
            <video
              ref={videoRef}
              src="/video%20intro.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="w-full h-auto aspect-video object-cover cursor-pointer block"
              onClick={togglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
            />

            {/* Big Centered Play Button (Only visible when paused) */}
            {!isPlaying && (
              <div
                onClick={togglePlay}
                className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[2px] cursor-pointer transition-all duration-200"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow-2xl transition-transform hover:scale-105 active:scale-95 pl-1">
                  <Play className="w-7 h-7 sm:w-9 sm:h-9 fill-current" />
                </div>
              </div>
            )}

            {/* Minimal Idle Sound Toggle (Visible when video is playing and user is not hovering) */}
            <button
              type="button"
              onClick={toggleMute}
              className={`absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-950/60 hover:bg-slate-950/85 text-white/90 hover:text-white backdrop-blur-md border border-white/15 shadow-lg transition-all duration-300 cursor-pointer ${
                isPlaying ? "opacity-100 group-hover:opacity-0 pointer-events-auto group-hover:pointer-events-none" : "opacity-0 pointer-events-none"
              }`}
              title={isMuted ? "Unmute audio" : "Mute audio"}
            >
              {isMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-white/70" />
                  <span className="text-[11px] font-medium tracking-wide">Sound Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-[11px] font-medium tracking-wide">Sound On</span>
                </>
              )}
            </button>

            {/* Sleek Auto-Hiding Controls Bar (Appears on Hover or when Paused) */}
            <div
              className={`absolute bottom-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent transition-all duration-300 ${
                !isPlaying
                  ? "opacity-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto"
              }`}
            >
              <div className="flex flex-col gap-2 max-w-full">
                {/* Scrubbable Progress Bar */}
                <div
                  className="group/scrub relative w-full h-1.5 hover:h-2.5 bg-white/20 hover:bg-white/30 rounded-full cursor-pointer transition-all duration-150 flex items-center"
                  onClick={handleSeek}
                >
                  <div
                    className="h-full bg-white rounded-full transition-all duration-75 relative"
                    style={{ width: `${progressPercentage}%` }}
                  >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md scale-0 group-hover/scrub:scale-100 transition-transform" />
                  </div>
                </div>

                {/* Controls Bottom Row */}
                <div className="flex items-center justify-between pt-0.5 text-white">
                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* Play/Pause */}
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="p-1.5 rounded-lg text-white/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                      title={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                    </button>

                    {/* Mute/Unmute */}
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="p-1.5 rounded-lg text-white/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                      title={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted ? (
                        <VolumeX className="h-4 w-4 text-white/70" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-emerald-400" />
                      )}
                    </button>

                    {/* Timestamp */}
                    <span className="text-[11px] sm:text-xs text-white/80 font-mono tracking-tight select-none">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Fullscreen */}
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="p-1.5 rounded-lg text-white/90 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
                      title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                    >
                      {isFullscreen ? (
                        <Minimize className="h-4 w-4" />
                      ) : (
                        <Maximize className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 text-center">
          <Link
            href="/compose"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white text-[#1a7ff0] hover:bg-slate-100 font-bold text-sm shadow-lg shadow-black/15 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <span>Start Free</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

