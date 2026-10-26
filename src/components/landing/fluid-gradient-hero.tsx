"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUp, Menu, X, Wand2 } from "lucide-react";

interface Partner {
  name: string;
  logo: React.ReactNode;
}

const HERO_PARTNERS: Partner[] = [
  {
    name: "Y Combinator",
    logo: (
      <div className="flex items-center gap-2">
        <div className="flex h-5 w-5 items-center justify-center rounded bg-[#ff6600] font-mono text-[11px] font-bold text-white shadow-sm">
          Y
        </div>
        <span className="font-bold tracking-tight text-white text-sm sm:text-base">
          Combinator
        </span>
      </div>
    ),
  },
  {
    name: "Sequoia Capital",
    logo: (
      <div className="flex items-center gap-1.5">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-emerald-300">
          <path d="M12 2L4 18h6v4h4v-4h6L12 2z" fill="currentColor" />
        </svg>
        <span className="font-extrabold tracking-widest text-white text-xs sm:text-sm uppercase">
          Sequoia
        </span>
      </div>
    ),
  },
  {
    name: "Andreessen Horowitz",
    logo: (
      <div className="flex items-center gap-1.5">
        <span className="font-black text-base sm:text-lg tracking-tight text-pink-300">a16z</span>
        <span className="font-medium text-xs text-white/80 hidden sm:inline">
          andreessen horowitz
        </span>
      </div>
    ),
  },
  {
    name: "Stripe",
    logo: (
      <span className="font-extrabold text-base sm:text-lg tracking-tight text-white">
        stripe
      </span>
    ),
  },
  {
    name: "Techstars",
    logo: (
      <div className="flex items-center gap-1.5">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#4ade80">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
        <span className="font-bold tracking-tight text-white text-xs sm:text-sm">
          techstars_
        </span>
      </div>
    ),
  },
  {
    name: "Founders Fund",
    logo: (
      <div className="flex items-center gap-1.5">
        <div className="flex h-4 w-4 items-center justify-center rounded bg-white text-slate-900 font-mono text-[9px] font-black">
          FF
        </div>
        <span className="font-bold tracking-tight text-white text-xs sm:text-sm uppercase">
          Founders Fund
        </span>
      </div>
    ),
  },
  {
    name: "Accel",
    logo: (
      <div className="flex items-center gap-1">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M5 12h14M12 5l7 7-7 7" stroke="#ff4d88" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <span className="font-bold text-xs sm:text-sm tracking-tight text-white">
          Accel
        </span>
      </div>
    ),
  },
  {
    name: "Index Ventures",
    logo: (
      <div className="flex items-center gap-1.5">
        <div className="h-3 w-3 bg-white transform rotate-45" />
        <span className="font-bold tracking-wider text-xs sm:text-sm uppercase text-white">
          Index Ventures
        </span>
      </div>
    ),
  },
];

export function FluidGradientHero() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [promptInput, setPromptInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    setIsSubmitting(true);
    const encoded = encodeURIComponent(promptInput.trim());
    router.push(`/compose?idea=${encoded}`);
  };

  // Triple items for seamless continuous marquee loop
  const partnerList = [...HERO_PARTNERS, ...HERO_PARTNERS, ...HERO_PARTNERS];

  return (
    <div className="relative w-full min-h-screen min-h-[100dvh] flex flex-col justify-between overflow-hidden bg-[#0066ff] text-slate-900 selection:bg-white/30 selection:text-white">
      {/* ════════════════════════════════════════════════════════════════
          BACKGROUND GRADIENT SYSTEM
          - Pure, crisp white (#ffffff) top 60% ensuring the entire headline
            & description are 100% on spotless white with MAXIMUM CONTRAST
          - Fluid vibrant electric blue (#0066ff, #0052cc) covering the lower 40%
      ════════════════════════════════════════════════════════════════ */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Base full-height gradient */}
        <div
          className="absolute inset-0 h-full w-full"
          style={{
            background:
              "linear-gradient(180deg, #ffffff 0%, #ffffff 54%, #f0f7ff 65%, #93c5fd 76%, #0066ff 90%, #0052cc 100%)",
          }}
        />

        {/* Ambient Fluid Blob Left (clamped to the lower section) */}
        <div
          className="absolute bottom-0 -left-20 h-[480px] w-[600px] rounded-[48%_52%_60%_40%/42%_55%_45%_58%] opacity-85 blur-[90px] animate-fluid-left"
          style={{
            background:
              "radial-gradient(circle at 40% 60%, #0077ff 0%, #0052cc 45%, #38bdf8 75%, transparent 100%)",
          }}
        />

        {/* Ambient Fluid Blob Right (clamped to the lower section) */}
        <div
          className="absolute bottom-0 -right-20 h-[500px] w-[640px] rounded-[55%_45%_42%_58%/58%_42%_58%_42%] opacity-90 blur-[90px] animate-fluid-right"
          style={{
            background:
              "radial-gradient(circle at 60% 60%, #0044cc 0%, #0066ff 40%, #60a5fa 70%, transparent 100%)",
          }}
        />

        {/* Center Ocean Base */}
        <div
          className="absolute -bottom-16 left-1/2 h-[400px] w-[900px] rounded-[50%] opacity-85 blur-[100px] animate-fluid-center"
          style={{
            background:
              "radial-gradient(circle at 50% 60%, #003db3 0%, #0066ff 50%, #7dd3fc 85%, transparent 100%)",
          }}
        />

        {/* Guaranteed Pure White Upper Mask (Covers down to 520px so headline is NEVER over blue) */}
        <div className="absolute top-0 inset-x-0 h-[480px] sm:h-[540px] bg-gradient-to-b from-white via-white to-transparent" />
      </div>

      {/* ════════════════════════════════════════════════════════════════
          1. MINIMAL TRANSPARENT NAVBAR (Top of Screen)
      ════════════════════════════════════════════════════════════════ */}
      <header className="relative z-30 mx-auto w-full max-w-7xl px-6 sm:px-8">
        <div className="flex h-16 sm:h-20 items-center justify-between border-b border-slate-100/60 sm:border-transparent">
          {/* Left: MyLink Logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0b1329] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 transition-colors group-hover:text-[#0066ff]">
              MyLink
            </span>
          </Link>

          {/* Center: Nav links */}
          <nav className="hidden md:flex items-center gap-8 text-[14px] font-medium text-slate-600">
            <Link href="#product" className="transition-colors hover:text-slate-950">
              Product
            </Link>
            <Link href="#features" className="transition-colors hover:text-slate-950">
              Features
            </Link>
            <Link href="#pricing" className="transition-colors hover:text-slate-950">
              Pricing
            </Link>
            <Link href="#resources" className="transition-colors hover:text-slate-950">
              Resources
            </Link>
          </nav>

          {/* Right: Sign In + Rounded Blue Button */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/login"
              className="px-3 py-2 text-[14px] font-medium text-slate-700 transition-colors hover:text-slate-950"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="group inline-flex items-center gap-1.5 rounded-full bg-[#0066ff] px-5 py-2.5 text-[14px] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#0052cc] hover:shadow-md hover:shadow-blue-500/20 active:scale-95"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 rounded-2xl bg-white/95 p-6 shadow-xl backdrop-blur-md border border-slate-100 animate-in fade-in slide-in-from-top-2">
            <nav className="flex flex-col gap-4 text-base font-medium text-slate-700">
              <Link
                href="#product"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#0066ff] transition-colors"
              >
                Product
              </Link>
              <Link
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#0066ff] transition-colors"
              >
                Features
              </Link>
              <Link
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#0066ff] transition-colors"
              >
                Pricing
              </Link>
              <Link
                href="#resources"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#0066ff] transition-colors"
              >
                Resources
              </Link>
              <hr className="border-slate-100 my-1" />
              <div className="flex flex-col gap-3 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 rounded-xl"
                >
                  Sign In
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-1.5 py-3 rounded-full bg-[#0066ff] text-sm font-semibold text-white shadow-md shadow-blue-500/25"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ════════════════════════════════════════════════════════════════
          2. HERO CONTENT (Firmly positioned in the pure white zone for maximum contrast)
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative z-10 mx-auto w-full max-w-4xl px-6 pt-6 sm:pt-10 pb-6 sm:pb-8 text-center">
        {/* Headline - 100% on pure white backdrop:
            Line 1: deep navy/black text
            Line 2: high-contrast, razor-sharp vibrant electric blue */}
        <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-tight text-[#0b1329] leading-[1.12] max-w-3xl mx-auto">
          Turn your ideas into a{" "}
          <span className="text-[#0055ff] font-extrabold block sm:inline">
            bigger LinkedIn presence
          </span>
        </h1>

        {/* Description */}
        <p className="mt-4 text-base sm:text-lg text-slate-600 font-normal max-w-xl mx-auto leading-relaxed">
          Create better content, plan your posts, and build your personal brand with AI.
        </p>

        {/* Interactive White Pill Input (transitions gracefully into the lower blue area) */}
        <div className="mt-8 sm:mt-10 max-w-xl mx-auto">
          <form
            onSubmit={handleInputSubmit}
            className="group relative flex items-center w-full rounded-full bg-white shadow-[0_24px_60px_-12px_rgba(0,40,180,0.35),0_6px_20px_rgba(0,0,0,0.08)] border border-slate-200/90 p-2 pl-6 transition-all duration-300 focus-within:border-[#0066ff] focus-within:ring-4 focus-within:ring-[#0066ff]/20 hover:shadow-[0_28px_70px_-12px_rgba(0,40,180,0.42)]"
          >
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="What do you want to share on LinkedIn today?"
              className="w-full bg-transparent text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none pr-3 font-normal"
            />

            {/* Circular blue arrow button */}
            <button
              type="submit"
              disabled={isSubmitting}
              aria-label="Generate LinkedIn post"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0066ff] text-white shadow-md shadow-blue-500/30 transition-all duration-200 hover:bg-[#0052cc] hover:scale-105 active:scale-95 disabled:opacity-70 cursor-pointer"
            >
              {isSubmitting ? (
                <Wand2 className="h-5 w-5 animate-spin" />
              ) : (
                <ArrowUp className="h-5 w-5 transition-transform group-hover:rotate-45" />
              )}
            </button>
          </form>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          3. DIRECT PARTNER LOGOS (NOT NESTED IN PILLS)
          - Header with clean divider lines: ─── Used by Y Combinator founders & top VCs ───
          - Logos displayed DIRECTLY on the blue field with zero pill borders or nested boxes
      ════════════════════════════════════════════════════════════════ */}
      <div className="relative z-20 w-full pb-8 sm:pb-12 pt-3">
        {/* Clean divider line header: ─── Used by Y Combinator founders & top VCs ─── */}
        <div className="flex items-center justify-center gap-3 text-white/75 mb-4 sm:mb-6 max-w-xl mx-auto px-6">
          <div className="h-[1px] flex-1 bg-white/25" />
          <span className="text-[10px] sm:text-[11px] font-bold tracking-widest uppercase text-white/90">
            USED BY Y COMBINATOR FOUNDERS & TOP VCS
          </span>
          <div className="h-[1px] flex-1 bg-white/25" />
        </div>

        {/* Direct Logos Marquee Track (NO nested pill cards, NO box borders) */}
        <div
          className="relative w-full overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
          }}
        >
          <div className="animate-marquee-ltr py-2 flex items-center gap-10 sm:gap-14">
            {partnerList.map((partner, idx) => (
              <div
                key={`${partner.name}-${idx}`}
                className="shrink-0 flex items-center justify-center opacity-85 hover:opacity-100 transition-opacity duration-200 cursor-default"
              >
                {partner.logo}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
