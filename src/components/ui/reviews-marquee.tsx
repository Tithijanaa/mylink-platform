"use client";

import React from "react";
import { BadgeCheck, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type ReviewCardT = {
  image: string;
  name: string;
  handle: string;
  role: string;
  text: string;
  metric?: string;
  rating?: number;
};

export const DEFAULT_ROW_1: ReviewCardT[] = [
  {
    image: "/images/avatars/sarah.jpg",
    name: "Sarah Jenkins",
    handle: "@sarahj_content",
    role: "Ghostwriter for 6 B2B CEOs",
    text: "The hook scoring is brutally honest. It flagged my first 3 drafts as low-retention, and after following its suggestions, my client's post broke 85k impressions in 48 hours.",
    metric: "85k+ Impressions",
    rating: 5,
  },
  {
    image: "/images/avatars/alex.jpg",
    name: "Alex Chen",
    handle: "@alexchen_tech",
    role: "Founder @ HyperScale (42k audience)",
    text: "Switched from Taplio and saved $45/month. The live preview matches LinkedIn's mobile app 100% pixel-perfect. No more surprise line breaks cutting off my punchlines.",
    metric: "Replaced Taplio",
    rating: 5,
  },
  {
    image: "/images/avatars/elena.jpg",
    name: "Elena Rostova",
    handle: "@elena_growth",
    role: "LinkedIn Top Voice · VP Marketing",
    text: "mylink feels like Linear for LinkedIn publishing. Ultra-fast keyboard navigation, clean dark mode, zero bloated engagement pods — just pure high-performance writing.",
    metric: "Top Voice",
    rating: 5,
  },
  {
    image: "/images/avatars/marcus.jpg",
    name: "Marcus Vance",
    handle: "@marcusvance",
    role: "SaaS Go-To-Market Consultant",
    text: "The carousel document generator alone is worth the subscription. I turned a messy Notion strategy doc into an 8-slide high-converting PDF carousel in under 90 seconds.",
    metric: "90s Carousel Builder",
    rating: 5,
  },
];

export const DEFAULT_ROW_2: ReviewCardT[] = [
  {
    image: "/images/avatars/priya.jpg",
    name: "Priya Patel",
    handle: "@priyacreates",
    role: "Head of Content @ Stealth AI",
    text: "The AI tone matching actually learns how you write. It studied my last 20 posts and mimicked my rhythm without generating robotic clichés or buzzwords.",
    metric: "Authentic Tone Match",
    rating: 5,
  },
  {
    image: "/images/avatars/david.jpg",
    name: "David Zhao",
    handle: "@davidzhao_hq",
    role: "Solo Founder · 2x Acquired",
    text: "Zero-downtime serverless scheduling. We schedule two weeks in advance, and the publishing engine hasn't skipped or delayed a single post in 5 months straight.",
    metric: "100% On-Time Delivery",
    rating: 5,
  },
  {
    image: "/images/avatars/rachel.jpg",
    name: "Rachel Gomez",
    handle: "@rachelgomez",
    role: "B2B Demand Gen Lead",
    text: "Our organic LinkedIn inbound pipeline jumped 140% after our 4 leadership execs standardized on mylink's scheduling calendar and winning pattern alerts.",
    metric: "+140% Inbound Pipeline",
    rating: 5,
  },
  {
    image: "/images/avatars/tom.jpg",
    name: "Tom Reynolds",
    handle: "@tomreynolds_vc",
    role: "Angel Investor & Creator",
    text: "Honest critique: I wanted more draft slots on the starter plan, but the winning pattern detector paid for itself on day 3. Upgrading to Pro was an instant decision.",
    metric: "Day-3 ROI",
    rating: 5,
  },
];

export function ReviewCard({ card }: { card: ReviewCardT }) {
  return (
    <div className="group/card relative p-5 rounded-2xl mx-3.5 shadow-sm hover:shadow-xl transition-all duration-300 w-80 sm:w-88 shrink-0 bg-white border border-slate-200/80 hover:border-[#1a7ff0]/40 flex flex-col justify-between">
      <div>
        {/* Creator Header */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              className="size-11 rounded-full object-cover ring-2 ring-slate-100 group-hover/card:ring-[#1a7ff0]/30 transition-all"
              src={card.image}
              alt={card.name}
              loading="lazy"
            />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-semibold text-sm text-slate-900 truncate">{card.name}</p>
              <BadgeCheck className="size-4 text-[#1a7ff0] shrink-0 fill-[#1a7ff0]/15" />
            </div>
            <p className="text-[11px] text-slate-500 truncate">{card.handle}</p>
            <p className="text-[10px] text-slate-400 font-medium truncate">{card.role}</p>
          </div>
        </div>

        {/* Rating Stars */}
        <div className="flex items-center gap-0.5 mt-3">
          {[...Array(card.rating || 5)].map((_, i) => (
            <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />
          ))}
        </div>

        {/* Testimonial Body */}
        <p className="text-xs sm:text-[13px] leading-relaxed pt-2.5 text-slate-700 font-normal">
          "{card.text}"
        </p>
      </div>

      {/* Metric Badge */}
      {card.metric && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1a7ff0] bg-blue-50/80 px-2.5 py-1 rounded-md border border-blue-100/60">
            {card.metric}
          </span>
          <span className="text-[10px] text-slate-400 font-medium">Verified Creator</span>
        </div>
      )}
    </div>
  );
}

function MarqueeRow({
  data,
  reverse = false,
  speed = 32,
}: {
  data: ReviewCardT[];
  reverse?: boolean;
  speed?: number;
}) {
  // Duplicate 4x to ensure uninterrupted looping across all ultrawide screen widths
  const quadrupled = React.useMemo(() => [...data, ...data, ...data, ...data], [data]);

  return (
    <div className="relative w-full overflow-hidden isolation-isolate group/track">
      {/* Left Blur Fade */}
      <div className="pointer-events-none absolute left-0 top-0 h-full w-24 sm:w-36 md:w-48 z-10 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent" />

      {/* Animated Marquee Track with Pause-on-Hover */}
      <div
        className={cn(
          "flex transform-gpu w-max hover:[animation-play-state:paused]",
          reverse ? "py-2 sm:py-3" : "py-2 sm:py-3"
        )}
        style={{
          animation: `mylinkMarqueeScroll ${speed}s linear infinite`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {quadrupled.map((card, i) => (
          <ReviewCard key={i} card={card} />
        ))}
      </div>

      {/* Right Blur Fade */}
      <div className="pointer-events-none absolute right-0 top-0 h-full w-24 sm:w-36 md:w-48 z-10 bg-gradient-to-l from-slate-50 via-slate-50/80 to-transparent" />
    </div>
  );
}

export function ReviewsMarquee({
  row1 = DEFAULT_ROW_1,
  row2 = DEFAULT_ROW_2,
  className,
}: {
  row1?: ReviewCardT[];
  row2?: ReviewCardT[];
  className?: string;
}) {
  return (
    <>
      <style>{`
        @keyframes mylinkMarqueeScroll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
      <div className={cn("flex flex-col gap-3 sm:gap-4 overflow-hidden", className)}>
        <MarqueeRow data={row1} reverse={false} speed={38} />
        <MarqueeRow data={row2} reverse={true} speed={42} />
      </div>
    </>
  );
}

export default ReviewsMarquee;
