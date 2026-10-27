"use client";

import { FluidGradientHero } from "@/components/landing/fluid-gradient-hero";
import { ProductVideoShowcase } from "@/components/landing/product-video-showcase";
import { StepJourneyShowcase } from "@/components/landing/step-journey-showcase";
import { MinimalPricing } from "@/components/landing/minimal-pricing";
import { ReviewsSection } from "@/components/landing/reviews-section";
import { MinimalFaq } from "@/components/landing/minimal-faq";
import PushpinTearFooter from "@/components/ui/pushpin-tear-footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-[#1a7ff0]/20 selection:text-[#1a7ff0] flex flex-col justify-between">
      {/* Main Landing Sections */}
      <main className="flex-1">
        {/* 1. Header Navigation Bar + Full-Screen Fluid Gradient Hero with Integrated Marquee */}
        <FluidGradientHero />

        {/* 2. Interactive Step Journey Feature Showcase ('Your Journey Starts Here') */}
        <StepJourneyShowcase />

        {/* 3. Full Blue Product Video Showcase (Right BEFORE Pricing Section) */}
        <ProductVideoShowcase />

        {/* 4. Social Proof & Honest Creator Reviews Marquee */}
        <ReviewsSection />

        {/* 5. Modern 3-Card Minimal Pricing Plans */}
        <MinimalPricing />

        {/* 5. Frequently Asked Questions (Minimal Taplio-Style Accordion) */}
        <MinimalFaq />
      </main>

      {/* 7. Pushpin Tear Footer (Untouched — the glorious torn poster finale) */}
      <footer id="contact" className="w-full bg-[#1a7ff0] relative z-10">
        <PushpinTearFooter
          brand="mylink."
          name="mylink"
          logoHref="/"
          logo={
            <span style={{ fontSize: "1.6em", fontWeight: 800, letterSpacing: "-0.03em", color: "#ffffff" }}>
              mylink
            </span>
          }
          sheet="#1a7ff0"
          paper="#faf9f5"
          paperInk="#0f172a"
          sheetInk="#ffffff"
          seed={37}
          height="720px"
          email="nexus.appdevloper@gmail.com"
          newsletter={{
            label: "The 1% LinkedIn Creator Playbook — delivered every other Friday",
            placeholder: "your@company.com",
          }}
          status={{
            label: "LinkedIn API v2 Connected · Live Dispatch Engine Active",
            href: "/compose",
          }}
          mark="EST. 2026 / LINKEDIN CONTENT OS"
          timeZone="America/New_York"
          timeLabel="NYC"
          socials={[
            { icon: "linkedin", label: "LinkedIn", href: "https://linkedin.com" },
            { icon: "x", label: "X / Twitter", href: "https://x.com" },
            { icon: "github", label: "GitHub", href: "https://github.com" },
          ]}
          columns={[
            {
              title: "platform",
              links: [
                { label: "AI Hook Architect", href: "/compose" },
                { label: "Smart Scheduling Queue", href: "/calendar" },
                { label: "Viral Post Studio", href: "/ai" },
                { label: "Audience Analytics", href: "/analytics" },
                { label: "About Us", href: "/about" },
              ],
              cta: { label: "open composer.", href: "/compose" },
            },
            {
              title: "policies & support",
              links: [
                { label: "Contact Us", href: "/contact" },
                { label: "Return & Refund Policy", href: "/refund-policy" },
                { label: "Cancellation Policy", href: "/cancellation-policy" },
                { label: "Shipping Policy", href: "/shipping-policy" },
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms of Service", href: "/terms" },
              ],
              cta: { label: "contact support.", href: "/contact" },
            },
          ]}
          sideLinks={[
            { icon: "shield", label: "privacy policy", href: "/privacy" },
            { icon: "doc", label: "terms of service", href: "/terms" },
          ]}
          chat={{ label: "talk to team", href: "mailto:nexus.appdevloper@gmail.com" }}
          copyright="© 2026 mylink · This website is operated by Sangamesh K · Support: +91 9741338102"
          credit="engineered for organic reach"
          handle={{ label: "@mylink_os", href: "https://linkedin.com" }}
        />

        {/* PayU Merchant Verification & Statutory Compliance Bar */}
        <div className="w-full bg-slate-900 text-slate-300 border-t border-slate-800 text-xs py-6 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div>
              <p className="font-bold text-white text-sm">
                This website is operated by Sangamesh K
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Registered Address: Bengaluru, Karnataka, India — 560001 · Telephone:{" "}
                <a href="tel:+919741338102" className="text-[#1a7ff0] hover:underline font-semibold">
                  +91 9741338102
                </a>{" "}
                · Email:{" "}
                <a href="mailto:nexus.appdevloper@gmail.com" className="text-[#1a7ff0] hover:underline font-semibold">
                  nexus.appdevloper@gmail.com
                </a>
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-300">
              <a href="/about" className="hover:text-white hover:underline transition-colors">
                About Us
              </a>
              <span className="text-slate-600">·</span>
              <a href="/contact" className="hover:text-white hover:underline transition-colors">
                Contact Us
              </a>
              <span className="text-slate-600">·</span>
              <a href="/refund-policy" className="hover:text-white hover:underline transition-colors">
                Return &amp; Refund Policy
              </a>
              <span className="text-slate-600">·</span>
              <a href="/cancellation-policy" className="hover:text-white hover:underline transition-colors">
                Cancellation Policy
              </a>
              <span className="text-slate-600">·</span>
              <a href="/shipping-policy" className="hover:text-white hover:underline transition-colors">
                Shipping Policy
              </a>
              <span className="text-slate-600">·</span>
              <a href="/privacy" className="hover:text-white hover:underline transition-colors">
                Privacy Policy
              </a>
              <span className="text-slate-600">·</span>
              <a href="/terms" className="hover:text-white hover:underline transition-colors">
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
