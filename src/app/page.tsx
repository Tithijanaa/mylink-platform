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
                { label: "Multi-Account Manager", href: "/accounts" },
              ],
              cta: { label: "open composer.", href: "/compose" },
            },
            {
              title: "resources",
              links: [
                { label: "Viral Hook Library (150+ Templates)", href: "/compose" },
                { label: "Creator Case Studies", href: "/analytics" },
                { label: "Frequently Asked Questions", href: "#faq" },
                { label: "Changelog & Updates", href: "/settings" },
              ],
              cta: { label: "start free.", href: "/login" },
            },
          ]}
          sideLinks={[
            { icon: "shield", label: "privacy policy", href: "/privacy" },
            { icon: "doc", label: "terms of service", href: "/terms" },
          ]}
          chat={{ label: "talk to team", href: "mailto:nexus.appdevloper@gmail.com" }}
          copyright="© 2026 mylink. Built for serious LinkedIn creators."
          credit="engineered for organic reach"
          handle={{ label: "@mylink_os", href: "https://linkedin.com" }}
        />
      </footer>
    </div>
  );
}
