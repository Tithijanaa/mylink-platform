"use client";

import React from "react";

export interface BrandList {
  image: string;
  lightimg?: string;
  name: string;
}

interface BrandSliderProps {
  brandList: BrandList[];
}

export default function BrandSlider({ brandList }: BrandSliderProps) {
  // Triple the items for a seamless infinite loop
  const list = [...brandList, ...brandList, ...brandList];

  return (
    <section className="relative w-full border-y border-slate-100 bg-slate-50/50 py-12 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 text-center mb-7">
        <p className="text-[11px] sm:text-xs font-bold tracking-widest uppercase text-slate-500">
          Used by Y Combinator founders, top VCs, and 10,000+ LinkedIn creators
        </p>
      </div>

      <div
        className="relative w-full overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
        }}
      >
        <div className="animate-marquee-ltr py-2 flex items-center gap-8 sm:gap-12">
          {list.map((brand, idx) => (
            <div
              key={`${brand.name}-${idx}`}
              className="flex shrink-0 items-center justify-center rounded-2xl bg-white px-6 py-3 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-slate-200/70 hover:border-blue-300 transition-all duration-300 hover:-translate-y-0.5 cursor-default"
            >
              <img
                src={brand.image}
                alt={brand.name}
                className="h-6 w-auto max-w-[120px] object-contain opacity-70 hover:opacity-100 transition-opacity"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
