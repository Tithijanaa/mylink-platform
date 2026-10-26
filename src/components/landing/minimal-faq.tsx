"use client";

import React, { useState } from "react";
import { ChevronDown, Plus, Minus } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: "What is MyLink and how does it help me grow on LinkedIn?",
    answer:
      "MyLink is an all-in-one LinkedIn Content Operating System designed for founders, executives, and creators. It helps you generate high-retention hooks, write authentic posts in your personal voice, auto-queue drops at peak engagement windows, and turn post impressions into booked inbound pipeline.",
  },
  {
    question: "Do I need to already be good at LinkedIn or writing?",
    answer:
      "Not at all. MyLink is designed so you don't have to face a blank page. You can input rough bullet points, voice notes, or raw ideas, and our framework engine transforms them into proven storytelling structures that captivate readers and trigger the LinkedIn algorithm's dwell-time boost.",
  },
  {
    question: "Will the posts sound like me or like generic AI?",
    answer:
      "They sound unmistakably like you. MyLink trains on your previous posts, preferred vocabulary, and tone. It filters out robotic corporate clichés and buzzwords, preserving your authentic perspective, contrarian insights, and personal narrative voice.",
  },
  {
    question: "Is MyLink safe to use with LinkedIn's Terms of Service?",
    answer:
      "100% safe. MyLink connects exclusively through the official LinkedIn API v2 via OAuth authentication. We never use unauthorized browser scrapers, headless extensions, or credential sharing that risk account restrictions. Your LinkedIn account and data remain completely secure.",
  },
  {
    question: "Can I connect multiple LinkedIn accounts, and can 2 people share one subscription?",
    answer:
      "Yes. You can connect multiple LinkedIn accounts to draft and schedule posts. Plus, our Pro plan allows 2 people to access the same subscription, so you and a teammate, co-founder, or assistant can collaborate on posting together.",
  },
  {
    question: "Can I cancel anytime, and is there a free plan?",
    answer:
      "Yes. You can start completely free with your Google account — no credit card required. You get free queue slots and basic AI hook scoring. If you upgrade to our Pro plans, you can cancel or change your plan at any time with zero long-term commitments.",
  },
  {
    question: "How does the '...see more' fold retention actually work?",
    answer:
      "The LinkedIn algorithm heavily measures dwell time. If readers don't click '...see more' within 3 seconds, your post is classified as low-signal and demoted. MyLink analyzes your opening 2-3 lines against 50,000+ top posts to ensure your curiosity gap and line breaks force readers to expand and finish your post.",
  },
];

export function MinimalFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="w-full bg-white py-20 sm:py-28 border-b border-slate-100">
      <div className="mx-auto max-w-4xl px-6 sm:px-8">
        {/* Minimal Section Header (Matches Taplio style) */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <p className="text-xs font-bold tracking-widest text-[#0066ff] uppercase mb-2">
            FREQUENTLY ASKED QUESTIONS
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-500 font-normal">
            Everything you need to know about the product, safety, and pricing.
          </p>
        </div>

        {/* Minimal FAQ List with Clean Divider Lines (Exact Taplio reference style) */}
        <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
          {FAQS.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div key={item.question} className="py-5 sm:py-6">
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  className="flex w-full items-center justify-between text-left group cursor-pointer focus:outline-none"
                  aria-expanded={isOpen}
                >
                  <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 group-hover:text-[#0066ff] transition-colors pr-6">
                    {item.question}
                  </span>
                  <div className="shrink-0 flex h-7 w-7 items-center justify-center rounded-full text-slate-500 group-hover:text-slate-900 transition-transform duration-200">
                    <ChevronDown
                      className={`h-5 w-5 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#0066ff]" : ""
                      }`}
                    />
                  </div>
                </button>

                {/* Expanded Answer */}
                {isOpen && (
                  <div className="mt-3.5 pr-8 animate-in fade-in slide-in-from-top-1 duration-200">
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Contact Help Link */}
        <div className="mt-12 text-center text-xs sm:text-sm text-slate-500">
          <span>Still have questions? </span>
          <a
            href="mailto:nexus.appdevloper@gmail.com"
            className="font-semibold text-[#0066ff] hover:underline"
          >
            Chat with our team
          </a>
        </div>
      </div>
    </section>
  );
}
