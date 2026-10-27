"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

interface PricingPlan {
  id: string;
  name: string;
  badge: string;
  monthlyPrice: string;
  yearlyPrice: string;
  period: string;
  annualBillingNote?: string;
  subtitle: string;
  buttonText: string;
  buttonHref: string;
  isPopular?: boolean;
  features: string[];
}

const PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    badge: "Starter",
    monthlyPrice: "₹0",
    yearlyPrice: "₹0",
    period: "/month",
    annualBillingNote: "Free forever · No payment card required",
    subtitle: "Try out basic posting, draft editing & AI hooks",
    buttonText: "Start Free",
    buttonHref: "/compose",
    features: [
      "1 Connected LinkedIn Account",
      "Up to 10 Scheduled Posts in Queue",
      "Post Editor with Live Desktop & Mobile Preview",
      "Basic AI Post & Hook Ideas",
      "Photo & Media Uploads",
      "1 User Access",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Pro",
    monthlyPrice: "₹299",
    yearlyPrice: "₹249",
    period: "/month",
    annualBillingNote: "Billed annually (₹2,988/year · Save ~17%)",
    subtitle: "Fair price for creators, founders & active professionals",
    buttonText: "Get Pro Access",
    buttonHref: "/compose?plan=pro",
    isPopular: true,
    features: [
      "Connect up to 3 LinkedIn Accounts",
      "Unlimited Scheduled Posts in Queue",
      "Visual Calendar & Smart Auto-Queue",
      "Can be used by 2 people (Shared login / seat)",
      "Unlimited AI Post Writing & Viral Hooks",
      "High-Res Photo & Media Publishing",
      "Reliable Automated Cloud Dispatch Engine",
    ],
  },
  {
    id: "custom",
    name: "Custom / Teams",
    badge: "Custom",
    monthlyPrice: "₹999",
    yearlyPrice: "₹799",
    period: "/month",
    annualBillingNote: "Billed annually (₹9,588/year) or custom invoicing",
    subtitle: "For growth agencies, ghostwriters & multiple accounts",
    buttonText: "Contact Sales",
    buttonHref: "mailto:nexus.appdevloper@gmail.com?subject=mylink%20Multiple%20Accounts%20Inquiry",
    features: [
      "5+ Connected LinkedIn Accounts & Company Pages",
      "Used by 2+ Team Members & Collaborators",
      "Unlimited Scheduled Posts & Priority Queue",
      "Full Visual Posting Calendar & Analytics",
      "Unlimited AI Post Writing & Brainstorming",
      "Priority Dispatch Engine with Instant Sync",
      "Dedicated Phone & WhatsApp Support (+91 9741338102)",
    ],
  },
];

export function MinimalPricing() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  return (
    <section id="pricing" className="relative w-full bg-[#fafafc] py-24 sm:py-32 border-b border-slate-100">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Pricing plans
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 font-normal">
            Choose the right plan for your needs.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-6 inline-flex items-center p-1 rounded-full bg-slate-200/70 border border-slate-200">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 cursor-pointer ${
                billingCycle === "monthly"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("yearly")}
              className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                billingCycle === "yearly"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>Annually</span>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                -20%
              </span>
            </button>
          </div>
        </div>

        {/* 3 Pricing Cards Grid */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {PLANS.map((plan) => {
            const price = billingCycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;

            return (
              <div
                key={plan.id}
                className={`relative rounded-[32px] bg-white p-3.5 sm:p-4 border transition-all duration-300 flex flex-col justify-between ${
                  plan.isPopular
                    ? "shadow-[0_16px_50px_rgba(30,58,138,0.08)] border-indigo-200/80 -translate-y-1.5 ring-1 ring-indigo-500/10"
                    : "shadow-[0_10px_35px_rgba(0,0,0,0.04)] border-slate-200/80 hover:shadow-[0_16px_45px_rgba(0,0,0,0.07)] hover:-translate-y-1"
                }`}
              >
                {/* Upper Inset Container */}
                <div
                  className={`rounded-[24px] p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                    plan.isPopular
                      ? "bg-gradient-to-b from-[#e8ecfa] via-[#e2eafc] to-[#d8e3fa] border border-[#cfdaf8]/80 shadow-xs"
                      : "bg-[#f4f5f8] border border-slate-200/40"
                  }`}
                >
                  <div>
                    {/* Badge Pill */}
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-white/95 text-slate-800 shadow-xs border border-slate-200/50">
                        {plan.badge}
                      </div>
                      {plan.isPopular && (
                        <span className="text-[10px] font-extrabold tracking-wide text-indigo-700 bg-indigo-100/80 border border-indigo-200 px-2 py-0.5 rounded-full uppercase">
                          ★ Most Popular
                        </span>
                      )}
                    </div>

                    {/* Price */}
                    <div className="mt-6 flex items-baseline">
                      <span className="text-4xl sm:text-5xl font-extrabold text-slate-950 tracking-tight">
                        {price}
                      </span>
                      {plan.period && (
                        <span className="text-slate-500 font-semibold text-sm ml-1.5">
                          {plan.period}
                        </span>
                      )}
                    </div>

                    {/* Subtitle */}
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 font-medium">
                      {plan.subtitle}
                    </p>

                    {/* Annual Savings Note */}
                    {billingCycle === "yearly" && plan.annualBillingNote && (
                      <p className="mt-1.5 text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        <span>✓</span> {plan.annualBillingNote}
                      </p>
                    )}
                  </div>

                  {/* Dark Pill CTA Button */}
                  <Link
                    href={plan.buttonHref}
                    className="mt-7 w-full py-3.5 px-6 rounded-full bg-[#111625] hover:bg-slate-800 text-white font-semibold text-sm text-center shadow-md shadow-slate-950/15 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] block cursor-pointer"
                  >
                    {plan.buttonText}
                  </Link>
                </div>

                {/* Lower Features Container with Checkmarks */}
                <div className="px-5 py-6 sm:px-6 sm:py-7 flex-1 flex flex-col justify-start">
                  <ul className="space-y-3.5">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-xs sm:text-sm text-slate-700 font-medium">
                        <Check className="h-4 w-4 text-slate-400 shrink-0 stroke-[2.2]" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* INR & Payment Gateway Trust Banner */}
        <div className="mt-12 text-center text-xs text-slate-500 font-medium space-y-1">
          <p>
            All plans are priced and billed in <strong className="text-slate-800">Indian Rupees (INR ₹)</strong>.
            Payments are secured by <strong className="text-slate-800">PayU India</strong> supporting UPI, Net Banking, and Cards.
          </p>
          <p>
            Instant digital provisioning upon checkout · This website is operated by <strong className="text-slate-800">Sangamesh K</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}
