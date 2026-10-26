"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Star, Users, Flame, ShieldCheck } from "lucide-react";
import { ReviewsMarquee } from "@/components/ui/reviews-marquee";

export function ReviewsSection() {
  return (
    <section id="reviews" className="py-20 sm:py-28 bg-slate-50 border-t border-slate-200/60 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 sm:mb-16">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#1a7ff0] border border-blue-200/60 shadow-xs mb-4">
            <Users className="w-3.5 h-3.5 text-[#1a7ff0]" />
            <span>Honest Creator & Founder Reviews</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Loved by founders, ghostwriters, and top voices
          </h2>

          <p className="mt-3 text-base sm:text-lg text-slate-600 font-normal">
            Real creators using mylink to write high-converting hooks, schedule accurately, and scale organic pipeline without the fluff.
          </p>

          {/* Social Proof Stats Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-slate-600 font-medium">
            <div className="flex items-center gap-1.5">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="size-4 fill-amber-400" />
                ))}
              </div>
              <span className="font-bold text-slate-900">4.9/5</span>
              <span className="text-slate-400">(240+ reviews)</span>
            </div>
            <div className="hidden sm:block text-slate-300">•</div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-emerald-500" />
              <span>100% Verified Accounts</span>
            </div>
            <div className="hidden sm:block text-slate-300">•</div>
            <div className="flex items-center gap-1.5">
              <Flame className="size-4 text-[#1a7ff0]" />
              <span>12M+ Impressions Tracked</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Scrolling Marquee (Pause on Hover) */}
      <div className="w-full">
        <ReviewsMarquee />
      </div>

      {/* Bottom CTA Banner */}
      <div className="mt-12 text-center">
        <Link
          href="/compose"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1a7ff0] hover:text-blue-700 transition-colors group cursor-pointer"
        >
          <span>Ready to elevate your LinkedIn presence? Start free today</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}

export default ReviewsSection;
