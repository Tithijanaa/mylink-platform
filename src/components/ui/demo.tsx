"use client";

import React from "react";
import { BadgeCheck, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type CardT = {
  image: string;
  name: string;
  handle: string;
  role?: string;
  text: string;
  metric?: string;
  date?: string;
  rating?: number;
};

export const DEFAULT_DATA_ROW_1: CardT[] = [
  {
    image: "/images/avatars/sarah.jpg",
    name: "Sarah Jenkins",
    handle: "@sarahj_content",
    role: "B2B Ghostwriter",
    text: "The hook scoring is brutally honest. It flagged my first 3 drafts as low-retention, and after following its suggestions, my post broke 85k impressions in 48 hours.",
    metric: "85k+ Impressions",
    rating: 5,
  },
  {
    image: "/images/avatars/alex.jpg",
    name: "Alex Chen",
    handle: "@alexchen_tech",
    role: "Founder @ HyperScale",
    text: "mylink made crafting and scheduling LinkedIn carousels an absolute breeze. Switched from Taplio and the live mobile preview is 100% accurate.",
    metric: "Replaced Taplio",
    rating: 5,
  },
  {
    image: "/images/avatars/elena.jpg",
    name: "Elena Rostova",
    handle: "@elena_growth",
    role: "LinkedIn Top Voice",
    text: "mylink feels like Linear for LinkedIn publishing. Ultra-fast keyboard navigation, clean interface, and zero bloated engagement pods.",
    metric: "Top Voice",
    rating: 5,
  },
  {
    image: "/images/avatars/marcus.jpg",
    name: "Marcus Vance",
    handle: "@marcusvance",
    role: "SaaS Go-To-Market Consultant",
    text: "The carousel document generator alone is worth 10x the price. Turned a Notion doc into an 8-slide PDF carousel in under 90 seconds.",
    metric: "90s Carousel Builder",
    rating: 5,
  },
];

export const DEFAULT_DATA_ROW_2: CardT[] = [
  {
    image: "/images/avatars/priya.jpg",
    name: "Priya Patel",
    handle: "@priyacreates",
    role: "Head of Content",
    text: "The AI tone matching actually learns how you write. It studied my past posts and mimicked my rhythm without robotic buzzwords.",
    metric: "Authentic Tone Match",
    rating: 5,
  },
  {
    image: "/images/avatars/david.jpg",
    name: "David Zhao",
    handle: "@davidzhao_hq",
    role: "Solo Founder",
    text: "Zero-downtime background scheduling. We schedule two weeks in advance, and the engine hasn't skipped a single post in 5 months.",
    metric: "100% On-Time Delivery",
    rating: 5,
  },
  {
    image: "/images/avatars/rachel.jpg",
    name: "Rachel Gomez",
    handle: "@rachelgomez",
    role: "Demand Gen Lead",
    text: "Our organic LinkedIn inbound pipeline jumped 140% after our leadership team standardized on mylink's calendar and winning pattern alerts.",
    metric: "+140% Inbound Pipeline",
    rating: 5,
  },
  {
    image: "/images/avatars/tom.jpg",
    name: "Tom Reynolds",
    handle: "@tomreynolds_vc",
    role: "Angel Investor",
    text: "Honest critique: I wanted more draft slots on the starter plan, but the winning pattern detector paid for itself on day 3.",
    metric: "Day-3 ROI",
    rating: 5,
  },
];

const Card = ({ card }: { card: CardT }) => (
  <div className="p-5 rounded-2xl mx-3.5 shadow-xs hover:shadow-xl transition-all duration-300 w-80 sm:w-88 shrink-0 bg-white border border-slate-200/80 hover:border-[#1a7ff0]/40 flex flex-col justify-between">
    <div>
      <div className="flex gap-3 items-center">
        <img
          className="size-11 rounded-full object-cover ring-2 ring-slate-100"
          src={card.image}
          alt={card.name}
          loading="lazy"
        />
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="font-semibold text-sm text-slate-900 truncate">{card.name}</p>
            <BadgeCheck className="size-4 text-[#1a7ff0] shrink-0 fill-[#1a7ff0]/15" />
          </div>
          <span className="text-[11px] text-slate-500 truncate">{card.handle}</span>
          {card.role && (
            <span className="text-[10px] text-slate-400 font-medium truncate">{card.role}</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-0.5 mt-3">
        {[...Array(card.rating || 5)].map((_, i) => (
          <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />
        ))}
      </div>

      <p className="text-xs sm:text-[13px] leading-relaxed pt-2.5 text-slate-700">
        "{card.text}"
      </p>
    </div>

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

function MarqueeRow({
  data,
  reverse = false,
  speed = 32,
}: {
  data: CardT[];
  reverse?: boolean;
  speed?: number;
}) {
  const quadrupled = React.useMemo(() => [...data, ...data, ...data, ...data], [data]);
  return (
    <div className="relative w-full overflow-hidden isolation-isolate group/track">
      <div className="pointer-events-none absolute left-0 top-0 h-full w-24 md:w-36 z-10 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent" />
      <div
        className={cn(
          "flex transform-gpu w-max hover:[animation-play-state:paused]",
          reverse ? "py-2 sm:py-3" : "py-2 sm:py-3"
        )}
        style={{
          animation: `marqueeScroll ${speed}s linear infinite`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {quadrupled.map((c, i) => (
          <Card key={i} card={c} />
        ))}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 h-full w-24 md:w-36 z-10 bg-gradient-to-l from-slate-50 via-slate-50/80 to-transparent" />
    </div>
  );
}

export default function Marquee({
  row1 = DEFAULT_DATA_ROW_1,
  row2 = DEFAULT_DATA_ROW_2,
  speed = 32,
}: {
  row1?: CardT[];
  row2?: CardT[];
  speed?: number;
}) {
  return (
    <>
      <style>{`
        @keyframes marqueeScroll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
      <div className="flex flex-col gap-3 sm:gap-4 overflow-hidden">
        <MarqueeRow data={row1} reverse={false} speed={speed} />
        <MarqueeRow data={row2} reverse={true} speed={speed + 4} />
      </div>
    </>
  );
}
