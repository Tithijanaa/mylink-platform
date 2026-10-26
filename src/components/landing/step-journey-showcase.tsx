"use client";

import React, { useState, useEffect, useRef } from "react";
import { Check, Calendar, MessageSquare, Users2, Sparkles, ArrowRight, Clock, MoreHorizontal, ThumbsUp, MessageCircle, Repeat2, Send, Flame, Zap, TrendingUp, CheckCircle2 } from "lucide-react";

interface JourneyStep {
  id: number;
  stepNumber: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  visual: React.ReactNode;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 1,
    stepNumber: "01",
    name: "Create",
    title: "Create: AI Hook & Voice Studio",
    subtitle: "Authentic LinkedIn Post Preview",
    description: "Scan 50,000+ top creator posts in your industry. Draft high-retention hooks with line breaks that force readers to click '...see more'.",
    badge: "Step 1 · Create",
    visual: (
      /* Authentic White LinkedIn Post Card (Matching User Reference Image 2) */
      <div className="w-full rounded-2xl bg-white p-5 sm:p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-slate-200/90 text-left">
        {/* Top Header: Creator Avatar & Identity */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-tr from-[#0066ff] to-[#38bdf8] text-white font-extrabold text-sm shadow-sm ring-2 ring-slate-100">
              SM
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-slate-900">Sangu M.</span>
                <span className="text-slate-400 text-xs">· 1st</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                Founder @ MyLink · Building the LinkedIn Content OS
              </p>
              <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                <span>Just now</span>
                <span>·</span>
                <span>🌐</span>
              </div>
            </div>
          </div>
          <button type="button" className="text-slate-400 hover:text-slate-600 p-1">
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>

        {/* Post Content with Viral Hook & Line Breaks */}
        <div className="mt-4 space-y-2 text-xs sm:text-sm text-slate-800 leading-relaxed font-sans">
          <p className="font-semibold text-slate-950">
            Most founders spend 6 hours writing a LinkedIn post that gets 14 likes.
          </p>
          <p className="text-slate-800 font-medium">
            The problem isn&apos;t your insight. It&apos;s line 2.
          </p>
          <p className="text-slate-600">
            Here is the exact 3-step &ldquo;Scroll-Stopper&rdquo; framework we used to scale to $180k inbound pipeline without spending $1 on ads:
          </p>
          <span className="text-[#0066ff] font-semibold text-xs cursor-pointer hover:underline">
            ...see more
          </span>
        </div>

        {/* AI Dwell Score Pill (Clean & Minimal) */}
        <div className="mt-4 flex items-center justify-between rounded-xl bg-blue-50/70 p-2.5 border border-blue-100/80 text-xs">
          <div className="flex items-center gap-1.5 text-[#0066ff] font-semibold text-[11px]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Hook Quality</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="font-bold text-emerald-600">98% Dwell Score</span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-600 font-medium">High Curiosity Gap</span>
          </div>
        </div>

        {/* Reactions Counter */}
        <div className="mt-4 flex items-center justify-between border-b border-slate-100 pb-2.5 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <span className="flex -space-x-1">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-white text-[8px]">👍</span>
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white text-[8px]">❤️</span>
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-white text-[8px]">💡</span>
            </span>
            <span className="font-medium text-slate-700">1,420</span>
          </div>
          <div className="flex items-center gap-3">
            <span>84 comments</span>
            <span>·</span>
            <span>26 reposts</span>
          </div>
        </div>

        {/* LinkedIn Action Buttons */}
        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-600 pt-1">
          <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 font-semibold text-slate-700">
            <ThumbsUp className="h-4 w-4" />
            <span>Like</span>
          </button>
          <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 font-semibold text-slate-700">
            <MessageCircle className="h-4 w-4" />
            <span>Comment</span>
          </button>
          <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 font-semibold text-slate-700">
            <Repeat2 className="h-4 w-4" />
            <span>Repost</span>
          </button>
          <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 font-semibold text-slate-700">
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </div>
      </div>
    ),
  },
  {
    id: 2,
    stepNumber: "02",
    name: "Schedule",
    title: "Schedule: Smart Algorithmic Queue",
    subtitle: "Content Calendar & Peak Timing",
    description: "Queue a full month of posts in 20 minutes. Auto-dispatch at your peak audience engagement hours when your target founders and VCs are online.",
    badge: "Step 2 · Schedule",
    visual: (
      /* Showcase How Calendar Looks (Clean, Minimal & White) */
      <div className="w-full rounded-2xl bg-white p-5 sm:p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-slate-200/90 text-left">
        {/* Calendar Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#0066ff]" />
            <span className="font-bold text-sm text-slate-900">Content Calendar</span>
            <span className="text-xs text-slate-400">· October 2026</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold bg-slate-100 p-1 rounded-lg text-slate-600">
            <span className="px-2 py-0.5 rounded bg-white shadow-xs text-slate-900">Week</span>
            <span className="px-2 py-0.5 text-slate-500">Month</span>
          </div>
        </div>

        {/* Week Calendar Timeline */}
        <div className="space-y-3 font-sans">
          {/* Tuesday Optimal Peak Slot (Highlighted) */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 transition-all hover:border-blue-300">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0066ff] text-white font-bold text-[10px]">
                  ✓
                </span>
                <span className="font-bold text-xs text-slate-900">Tuesday, Oct 24</span>
                <span className="text-[10px] text-slate-500">· 8:30 AM EDT</span>
              </div>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Peak Velocity (+48%)
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-800 truncate">
              &ldquo;5 hard lessons learned scaling from 0 to $1M ARR without ads...&rdquo;
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>Audience Target: US & EU Founders</span>
              <span className="text-[#0066ff] font-medium font-mono">🟢 Scheduled</span>
            </div>
          </div>

          {/* Thursday Slot */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-slate-700 font-bold text-[10px]">
                  2
                </span>
                <span className="font-bold text-xs text-slate-800">Thursday, Oct 26</span>
                <span className="text-[10px] text-slate-500">· 9:15 AM EDT</span>
              </div>
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
                Morning Slot
              </span>
            </div>
            <p className="text-xs font-medium text-slate-700 truncate">
              &ldquo;Why 90% of LinkedIn hooks fail in the first 3 lines (Carousel Breakdown)...&rdquo;
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>Audience Target: B2B Operators</span>
              <span className="text-slate-600 font-mono">🟢 Scheduled</span>
            </div>
          </div>

          {/* Friday Slot */}
          <div className="rounded-xl border border-dashed border-slate-200 p-3 bg-white">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium">Friday, Oct 27 · 11:00 AM EDT</span>
              <span className="text-[#0066ff] font-semibold text-[11px] cursor-pointer hover:underline">
                + Auto-Fill Slot
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 3,
    stepNumber: "03",
    name: "Engage",
    title: "Engage: High-Signal Conversation Radar",
    subtitle: "Network & Reach Expansion",
    description: "Show up automatically on the right creators' posts. Leave insightful, value-rich comments that turn other people's audiences into your followers.",
    badge: "Step 3 · Engage",
    visual: (
      /* Showcase How Engagement Radar Looks (Clean, Minimal & White) */
      <div className="w-full rounded-2xl bg-white p-5 sm:p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-slate-200/90 text-left">
        {/* Engagement Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[#0066ff]" />
            <span className="font-bold text-sm text-slate-900">Conversation Radar</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>8 Target ICPs Active Now</span>
          </div>
        </div>

        {/* Live Conversation Alerts */}
        <div className="space-y-3 font-sans">
          {/* Conversation Item 1 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-[10px]">
                  SC
                </div>
                <div>
                  <span className="font-bold text-xs text-slate-900">Sarah Chen</span>
                  <span className="text-[10px] text-slate-500 ml-1.5">Partner @ Accel</span>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-400">4m ago</span>
            </div>
            <p className="text-xs text-slate-700 italic bg-white p-2.5 rounded-lg border border-slate-100">
              &ldquo;What is the #1 mistake founders make when scaling organic B2B inbound?&rdquo;
            </p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-semibold text-[#0066ff] flex items-center gap-1">
                <Zap className="h-3 w-3 text-amber-500" /> AI Suggested Insight Generated
              </span>
              <button type="button" className="px-2.5 py-1 rounded-md bg-[#0066ff] text-white text-[11px] font-semibold hover:bg-[#0052cc]">
                Reply Now
              </button>
            </div>
          </div>

          {/* Organic Reach Amplifier Pill */}
          <div className="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-3 border border-blue-100 flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-slate-900">2nd-Degree Network Reach</p>
              <p className="text-[10px] text-slate-500">Comments placed in early 30 minutes</p>
            </div>
            <span className="font-mono text-base font-extrabold text-[#0066ff]">+314%</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 4,
    stepNumber: "04",
    name: "Connect",
    title: "Connect: Inbound Pipeline & Lead CRM",
    subtitle: "Revenue & Qualified Discovery Calls",
    description: "Track profile visitors, capture inbound leads from post comments, and turn audience attention into qualified pipeline and booked discovery calls.",
    badge: "Step 4 · Connect",
    visual: (
      /* Showcase How Connect / Pipeline Looks (Clean, Minimal & White) */
      <div className="w-full rounded-2xl bg-white p-5 sm:p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] border border-slate-200/90 text-left">
        {/* Connect Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Users2 className="h-4 w-4 text-[#0066ff]" />
            <span className="font-bold text-sm text-slate-900">Inbound Pipeline CRM</span>
          </div>
          <span className="font-mono font-bold text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
            +$48,200 Attributed
          </span>
        </div>

        {/* Lead Rows */}
        <div className="space-y-2.5 font-sans">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
                  DM
                </div>
                <div>
                  <span className="font-bold text-xs text-slate-900">David Miller</span>
                  <span className="text-[10px] text-slate-500 ml-1.5">VP Engineering @ ScaleUp</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                High Intent ICP
              </span>
            </div>
            <p className="text-[11px] text-slate-600 pl-9">
              Sent DM: &ldquo;Saw your post on AI workflows — let&apos;s book a 15-min demo.&rdquo;
            </p>
            <div className="flex items-center justify-between text-[10px] text-slate-500 pl-9 pt-1">
              <span>Attributed to: Tuesday Hook Post</span>
              <span className="font-semibold text-emerald-600">📅 Call Booked Tomorrow</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold text-[10px]">
                  ER
                </div>
                <div>
                  <span className="font-bold text-xs text-slate-900">Elena Rostova</span>
                  <span className="text-[10px] text-slate-500 ml-1.5">Founder & CEO @ CloudAI</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold text-[10px]">
                Profile Visitor (3x)
              </span>
            </div>
            <p className="text-[11px] text-slate-600 pl-9">
              Saved post · Followed profile · Ready for warm connection outreach
            </p>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-1 px-1">
            <span>38 Active Qualified Leads</span>
            <span className="font-bold text-[#0066ff] cursor-pointer hover:underline">Export to CRM →</span>
          </div>
        </div>
      </div>
    ),
  },
];

export function StepJourneyShowcase() {
  const [activeStep, setActiveStep] = useState(1);
  const scrollSectionRef = useRef<HTMLDivElement>(null);

  // Bi-directional scroll-driven stepping:
  // As user scrolls down: 1 -> 2 -> 3 -> 4
  // As user scrolls back up: 4 -> 3 -> 2 -> 1
  useEffect(() => {
    const handleScroll = () => {
      if (!scrollSectionRef.current) return;
      const rect = scrollSectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Distance scrolled through the sticky container
      const totalScrollable = rect.height - windowHeight;
      if (totalScrollable <= 0) return;

      const currentScroll = -rect.top;
      const progress = Math.max(0, Math.min(1, currentScroll / totalScrollable));

      // Calculate step (1, 2, 3, or 4) based on scroll progress
      let step = 1;
      if (progress >= 0.72) {
        step = 4;
      } else if (progress >= 0.46) {
        step = 3;
      } else if (progress >= 0.20) {
        step = 2;
      } else {
        step = 1;
      }

      setActiveStep(step);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Click step to smoothly jump to that milestone
  const scrollToStep = (stepId: number) => {
    setActiveStep(stepId);
    if (!scrollSectionRef.current) return;
    const rect = scrollSectionRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const sectionTop = rect.top + scrollTop;
    const scrollableDistance = rect.height - window.innerHeight;

    // Target positions: 0%, 30%, 60%, 90%
    const targetProgress = (stepId - 1) / 3;
    const targetY = sectionTop + targetProgress * scrollableDistance;

    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  };

  const currentStepData = JOURNEY_STEPS.find((s) => s.id === activeStep) || JOURNEY_STEPS[0];

  return (
    /* Section container with generous top and bottom padding so it never collides with hero or pricing */
    <section
      ref={scrollSectionRef}
      className="relative w-full bg-white border-b border-slate-100 md:min-h-[260vh] pt-24 pb-32 sm:pt-32 sm:pb-40"
    >
      {/* Sticky content pinned with comfortable breathing room from top of viewport */}
      <div className="md:sticky md:top-16 lg:top-20 z-10 w-full">
        <div className="mx-auto max-w-6xl px-6 sm:px-8 w-full">
          {/* Section Header with clear breathing room */}
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <p className="text-xs font-bold tracking-widest text-[#0066ff] uppercase mb-2">
              THE 4-STEP GROWTH LOOP
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Your Journey Starts Here
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 font-normal">
              Scroll down to step through the engine — from viral hook to booked pipeline.
            </p>
          </div>

          {/* Desktop View: Bi-directional Stepper + Sticky White Mockup */}
          <div className="hidden md:grid md:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: 4 Steps (Create, Schedule, Engage, Connect) */}
            <div className="md:col-span-6 space-y-2.5">
              {JOURNEY_STEPS.map((step) => {
                const isActive = activeStep === step.id;

                return (
                  <div
                    key={step.id}
                    onClick={() => scrollToStep(step.id)}
                    className={`group relative flex items-start gap-3.5 p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
                      isActive
                        ? "bg-slate-50 shadow-sm border border-slate-200 -translate-x-1"
                        : "hover:bg-slate-50/50 border border-transparent opacity-60 hover:opacity-90"
                    }`}
                  >
                    {/* Step Number / Check Icon */}
                    <div className="mt-0.5 shrink-0">
                      {isActive ? (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0066ff] text-white shadow-sm transition-transform scale-105">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 text-slate-500 font-semibold text-xs transition-colors group-hover:border-slate-500">
                          {step.id}
                        </div>
                      )}
                    </div>

                    {/* Step Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#0066ff]">
                          {step.name}
                        </span>
                      </div>
                      <h3
                        className={`text-base font-bold tracking-tight transition-colors mt-0.5 ${
                          isActive ? "text-slate-900" : "text-slate-600 group-hover:text-slate-900"
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p
                        className={`mt-1 text-xs sm:text-sm leading-relaxed transition-all ${
                          isActive ? "text-slate-600 line-clamp-2" : "text-slate-400 line-clamp-1"
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Column: Clean White Dynamic Mockup Card */}
            <div className="md:col-span-6">
              <div className="relative rounded-3xl p-3 sm:p-5 bg-gradient-to-br from-slate-100/80 via-slate-50 to-blue-50/30 border border-slate-200/80 shadow-xl shadow-blue-500/5 transition-all duration-500">
                {/* Visual Header */}
                <div className="flex items-center justify-between mb-3 px-2">
                  <span className="text-xs font-bold tracking-wider text-[#0066ff] uppercase">
                    {currentStepData.badge}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {currentStepData.subtitle}
                  </span>
                </div>

                {/* Animated Visual Card (Clean & White) */}
                <div
                  key={currentStepData.id}
                  className="transition-all duration-300 transform animate-in fade-in slide-in-from-right-3"
                >
                  {currentStepData.visual}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile View: Clean Tab Stepper & Expandable Visual Card */}
          <div className="md:hidden space-y-4">
            {/* Step Selection Pills */}
            <div className="flex items-center justify-between gap-1 bg-slate-100 p-1 rounded-xl">
              {JOURNEY_STEPS.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(step.id)}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    activeStep === step.id
                      ? "bg-white text-[#0066ff] shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {step.name}
                </button>
              ))}
            </div>

            {/* Active Card Details on Mobile */}
            <div className="rounded-2xl border border-slate-200 p-5 bg-slate-50/50">
              <h3 className="font-bold text-base text-slate-900">{currentStepData.title}</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {currentStepData.description}
              </p>
              <div className="mt-4">
                {currentStepData.visual}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
