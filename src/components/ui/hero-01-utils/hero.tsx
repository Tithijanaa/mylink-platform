"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowUp, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AvatarList {
  image: string;
}

interface HeroSectionProps {
  avatarList: AvatarList[];
}

export default function HeroSection({ avatarList }: HeroSectionProps) {
  const router = useRouter();
  const [promptInput, setPromptInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    router.push(`/compose?idea=${encodeURIComponent(promptInput.trim())}`);
  };

  return (
    <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24 text-center">
      {/* Background Fluid Gradient */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, #ffffff 0%, #ffffff 45%, #eff6ff 62%, #bfdbfe 76%, #3b82f6 90%, #0066ff 100%)",
          }}
        />
        <div className="absolute -bottom-44 -left-24 h-[440px] w-[540px] rounded-[50%] opacity-80 blur-[90px] animate-fluid-left bg-gradient-to-tr from-[#0066ff] to-[#38bdf8]" />
        <div className="absolute -bottom-44 -right-20 h-[480px] w-[580px] rounded-[50%] opacity-85 blur-[95px] animate-fluid-right bg-gradient-to-tl from-[#0066ff] to-[#60a5fa]" />
      </div>

      <div className="mx-auto max-w-4xl px-6">
        {/* Creator Avatars & Review Badge */}
        <div className="inline-flex items-center gap-3 rounded-full bg-white/80 p-1.5 pr-4 border border-slate-200/80 shadow-sm backdrop-blur-md mb-8">
          <div className="flex -space-x-2 overflow-hidden">
            {avatarList.slice(0, 4).map((avatar, i) => (
              <img
                key={i}
                src={avatar.image}
                alt="Creator avatar"
                className="inline-block h-7 w-7 rounded-full ring-2 ring-white object-cover"
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-700">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-current" />
              ))}
            </div>
            <span className="font-semibold text-slate-800">4.9/5</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600 font-medium">10,000+ creators</span>
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-[64px] font-bold tracking-tight text-[#0b1329] leading-[1.12]">
          Turn your ideas into a{" "}
          <span className="text-[#0062ff] font-extrabold">
            bigger LinkedIn presence
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mt-5 text-base sm:text-lg text-slate-600 font-normal max-w-xl mx-auto leading-relaxed">
          Create better content, plan your posts, and build your personal brand with AI.
        </p>

        {/* Interactive White Pill Input */}
        <div className="mt-10 max-w-xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="group relative flex items-center w-full rounded-full bg-white shadow-[0_20px_50px_-10px_rgba(0,80,255,0.18),0_4px_16px_rgba(0,0,0,0.06)] border border-slate-200/90 p-2 pl-6 transition-all duration-300 focus-within:border-[#0066ff] focus-within:ring-4 focus-within:ring-[#0066ff]/10 hover:shadow-[0_24px_60px_-10px_rgba(0,80,255,0.24)]"
          >
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="What do you want to share on LinkedIn today?"
              className="w-full bg-transparent text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none pr-3 font-normal"
            />
            <button
              type="submit"
              aria-label="Generate LinkedIn post"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0066ff] text-white shadow-md shadow-blue-500/30 transition-all duration-200 hover:bg-[#0052cc] hover:scale-105 active:scale-95 cursor-pointer"
            >
              <ArrowUp className="h-5 w-5 transition-transform group-hover:rotate-45" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
