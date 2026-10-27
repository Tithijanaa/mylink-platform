import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Zap,
  Target,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  Users,
  Award,
  Globe2,
  Lock,
} from "lucide-react";

export const metadata = {
  title: "About Us — mylink",
  description:
    "Learn about mylink, the LinkedIn Content Operating System operated by Sangamesh K. Our mission, technology, and commitment to safe, high-reach creator growth.",
};

const STATS = [
  { value: "100%", label: "Official LinkedIn API v2 (Zero Scrapers)" },
  { value: "99.9%", label: "Uptime on Scheduled Cloud Dispatch" },
  { value: "10x", label: "Faster Content Ideation with AI Engine" },
  { value: "0", label: "Account Bans or Credential Risks" },
];

const VALUES = [
  {
    icon: ShieldCheck,
    title: "100% Account Safety First",
    description:
      "Unlike risky browser extensions that scrape LinkedIn and risk permanent account bans, mylink connects strictly through official LinkedIn OAuth 2.0 & Community Management APIs.",
  },
  {
    icon: Zap,
    title: "Creator-Centric Velocity",
    description:
      "We build tools that save 10+ hours per week for founders, executives, and creators — from AI hook generation to seamless scheduling queues.",
  },
  {
    icon: Lock,
    title: "Strict Data Confidentiality",
    description:
      "Your drafts, scheduled posts, and audience metrics are encrypted and strictly isolated. We never sell your data or train public models on your private content.",
  },
  {
    icon: Target,
    title: "Organic Reach Engineering",
    description:
      "Every feature is designed around LinkedIn's actual algorithm signals: retention hooks, line breaks, mobile readability, and optimal engagement timing.",
  },
];

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-[#1a7ff0]/20 selection:text-[#1a7ff0]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
            <div className="h-4 w-px bg-slate-200 hidden sm:block" />
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-[#1a7ff0] flex items-center justify-center text-white font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
                m
              </div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                mylink<span className="text-[#1a7ff0]">.</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-1 text-xs font-semibold">
              <span className="px-2.5 py-1 bg-white text-[#1a7ff0] rounded-md shadow-xs">About</span>
              <Link href="/contact" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Contact
              </Link>
              <Link href="/privacy" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Terms
              </Link>
              <Link href="/refund-policy" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Refund
              </Link>
              <Link href="/cancellation-policy" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Cancel
              </Link>
              <Link href="/shipping-policy" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Shipping
              </Link>
            </div>
            <Link
              href="/login"
              className="px-4 py-2 text-xs sm:text-sm font-bold bg-[#1a7ff0] hover:bg-[#1466c4] text-white rounded-lg shadow-sm transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/80 py-16 sm:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#1a7ff0] text-xs font-bold uppercase tracking-wider mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Empowering the Next Generation of Creators
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            The LinkedIn Content Operating System Built for Serious Growth
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            mylink was engineered to replace clunky spreadsheets, unreliable schedulers, and account-banning browser
            extensions with an enterprise-grade workspace for crafting, previewing, and scheduling high-performing LinkedIn posts.
          </p>

          {/* Mandatory Legal Operator Banner for PayU Compliance */}
          <div className="mt-8 inline-block max-w-2xl bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs sm:text-sm text-slate-700 font-medium">
            <p className="text-slate-900 font-bold mb-1">Legal Operating Entity</p>
            <p>
              This website is operated by <span className="font-bold text-[#1a7ff0]">Sangamesh K</span>. All software
              development, digital services, and payment processing for mylink are managed under registered legal operations
              in Bengaluru, Karnataka, India.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="bg-slate-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {STATS.map((stat, i) => (
              <div key={i} className="space-y-2">
                <div className="text-3xl sm:text-4xl font-extrabold text-[#1a7ff0]">{stat.value}</div>
                <div className="text-xs sm:text-sm text-slate-300 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Mission & Story Section */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="space-y-16">
          {/* Section 1: Our Mission */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1a7ff0] flex items-center justify-center font-bold">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Our Mission & Vision</h2>
            </div>
            <div className="prose prose-slate max-w-none text-slate-600 text-base leading-relaxed space-y-4">
              <p>
                In 2026, LinkedIn is the premier global network for B2B pipeline, executive authority, and personal brand building.
                Yet most creators and founders struggle with inconsistent posting schedules, writer’s block, and the fear of account
                restrictions from unauthorized third-party scrapers.
              </p>
              <p>
                <strong>mylink</strong> solves this with a modern, official API-driven platform. We provide an intuitive live post
                preview matching LinkedIn’s exact desktop and mobile feed rendering, AI-powered hook brainstorming trained on top 1%
                performing frameworks, and an ultra-reliable automated cloud queue that delivers posts at peak engagement windows.
              </p>
            </div>
          </div>

          {/* Section 2: Core Values */}
          <div>
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">What We Stand For</h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                Core principles guiding our architecture, product features, and customer relationships.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {VALUES.map((val, i) => {
                const Icon = val.icon;
                return (
                  <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 hover:border-blue-200 transition-colors shadow-xs">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1a7ff0] flex items-center justify-center mb-5">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{val.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{val.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Leadership & Official Entity */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1a7ff0] flex items-center justify-center font-bold">
                <Users className="h-5 w-5" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Founder & Legal Representation</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
              <div className="md:col-span-2 space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  mylink is founded and led by <strong>Sangamesh K</strong>, an engineer and technology creator passionate
                  about building reliable, high-utility software for digital operators.
                </p>
                <p>
                  Every line of code and customer query is addressed with a commitment to technical precision, fair Indian Rupee
                  pricing, and zero-compromise security standards.
                </p>

                <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm font-semibold text-slate-700">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1a7ff0]" />
                    <span>Proprietor: Sangamesh K</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1a7ff0]" />
                    <span>HQ: Bengaluru, Karnataka, India</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1a7ff0]" />
                    <span>Official Support: +91 9741338102</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1a7ff0]" />
                    <span>Verified Payment Partner: PayU India</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-center space-y-3">
                <div className="w-20 h-20 mx-auto rounded-full bg-[#1a7ff0] text-white flex items-center justify-center text-2xl font-black shadow-md">
                  SK
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-base">Sangamesh K</h4>
                  <p className="text-xs text-[#1a7ff0] font-semibold">Founder & Operator</p>
                </div>
                <div className="text-xs text-slate-500 pt-2 border-t border-slate-200">
                  <p>Bengaluru, Karnataka</p>
                  <p>nexus.appdevloper@gmail.com</p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Quick Links to Policies */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-8 sm:p-10 text-center">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Transparency & Customer Policies</h3>
            <p className="text-sm text-slate-600 max-w-xl mx-auto mb-6">
              Review our terms, security protocols, and operational compliance policies below:
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-semibold">
              <Link href="/contact" className="px-4 py-2 bg-white text-slate-800 rounded-lg border border-slate-200 hover:border-[#1a7ff0] hover:text-[#1a7ff0] transition-colors shadow-2xs">
                Contact Us
              </Link>
              <Link href="/privacy" className="px-4 py-2 bg-white text-slate-800 rounded-lg border border-slate-200 hover:border-[#1a7ff0] hover:text-[#1a7ff0] transition-colors shadow-2xs">
                Privacy Policy
              </Link>
              <Link href="/terms" className="px-4 py-2 bg-white text-slate-800 rounded-lg border border-slate-200 hover:border-[#1a7ff0] hover:text-[#1a7ff0] transition-colors shadow-2xs">
                Terms of Service
              </Link>
              <Link href="/refund-policy" className="px-4 py-2 bg-white text-slate-800 rounded-lg border border-slate-200 hover:border-[#1a7ff0] hover:text-[#1a7ff0] transition-colors shadow-2xs">
                Return & Refund Policy
              </Link>
              <Link href="/cancellation-policy" className="px-4 py-2 bg-white text-slate-800 rounded-lg border border-slate-200 hover:border-[#1a7ff0] hover:text-[#1a7ff0] transition-colors shadow-2xs">
                Cancellation Policy
              </Link>
              <Link href="/shipping-policy" className="px-4 py-2 bg-white text-slate-800 rounded-lg border border-slate-200 hover:border-[#1a7ff0] hover:text-[#1a7ff0] transition-colors shadow-2xs">
                Shipping & Delivery Policy
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-semibold text-slate-700">
            This website is operated by Sangamesh K · Official Support: +91 9741338102
          </p>
          <p>© {new Date().getFullYear()} mylink. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
