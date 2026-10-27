import Link from "next/link";
import { 
  FileText, 
  ShieldCheck, 
  CreditCard, 
  Sparkles, 
  ArrowLeft, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  Scale, 
  HelpCircle,
  Users
} from "lucide-react";

export const metadata = {
  title: "Terms of Service — mylink",
  description: "Terms and conditions governing the use of mylink's LinkedIn Content Operating System, subscriptions, and official API services.",
};

const SECTIONS = [
  { id: "acceptance", label: "1. Acceptance of Terms" },
  { id: "service-description", label: "2. Description of the Service" },
  { id: "account-security", label: "3. Account Security & Credentials" },
  { id: "acceptable-use", label: "4. Acceptable Use & Conduct" },
  { id: "subscriptions", label: "5. Subscriptions, Pricing & Refunds" },
  { id: "intellectual-property", label: "6. Content Ownership & IP" },
  { id: "linkedin-compliance", label: "7. LinkedIn API Compliance" },
  { id: "disclaimers", label: "8. Disclaimers & Limitation of Liability" },
  { id: "termination", label: "9. Account Termination & Cancellation" },
  { id: "governing-law", label: "10. Governing Law & Contact" },
];

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-[#1a7ff0]/20 selection:text-[#1a7ff0]">
      {/* Top Navigation */}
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
              <span className="font-extrabold text-lg tracking-tight text-slate-900">mylink<span className="text-[#1a7ff0]">.</span></span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-1 text-xs font-semibold">
              <Link href="/about" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">About</Link>
              <Link href="/privacy" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">Privacy</Link>
              <span className="px-2.5 py-1 bg-white text-[#1a7ff0] rounded-md shadow-xs">Terms</span>
              <Link href="/refund-policy" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">Refund</Link>
              <Link href="/cancellation-policy" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">Cancel</Link>
              <Link href="/shipping-policy" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">Shipping</Link>
              <Link href="/contact" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">Contact</Link>
            </div>
            <Link
              href="/login"
              className="px-4 py-2 text-xs font-bold rounded-lg bg-[#1a7ff0] text-white hover:bg-[#1569c7] transition-all shadow-sm"
            >
              Open App
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-white via-white to-slate-50 border-b border-slate-200/60 pt-12 pb-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold text-[#1a7ff0] mb-5">
            <Scale className="h-3.5 w-3.5" />
            <span>Showcase Commercial &amp; Platform Terms</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 mb-4">
            Terms of Service
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
            Welcome to <strong className="text-slate-900 font-semibold">mylink</strong>. By creating a workspace or using our platform, 
            you agree to these Terms. We strive to keep them clear, fair, and free of unnecessary legalese.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-md">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Last Revised: October 2026
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-md">
              Version: 2.4
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-md">
              Agreement Type: User &amp; Customer Agreement
            </span>
          </div>

          {/* Quick Pillar Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-[#1a7ff0]/40 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1a7ff0] flex items-center justify-center mb-3">
                <Sparkles className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 mb-1">100% Your Content</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                You retain all rights and ownership over posts, images, and copy drafted inside mylink.
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-[#1a7ff0]/40 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <CreditCard className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 mb-1">Clear $9/mo Pricing</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Pro tier allows 2-person account sharing with transparent monthly or annual billing.
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-[#1a7ff0]/40 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 mb-1">Safe API Standards</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Built strictly around LinkedIn Developer v2 API guidelines. No unauthorized bot scrapers.
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-[#1a7ff0]/40 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <Users className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 mb-1">Cancel Anytime</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                1-click cancellation directly from your dashboard billing settings. No lock-ins.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Document Body */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Table of Contents (Sticky on Desktop) */}
          <aside className="lg:col-span-4 hidden lg:block">
            <div className="sticky top-24 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                Sections &amp; Terms
              </h3>
              <nav className="space-y-1.5 text-xs font-semibold">
                {SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block px-3 py-2 rounded-lg text-slate-600 hover:text-[#1a7ff0] hover:bg-blue-50/60 transition-colors"
                  >
                    {sec.label}
                  </a>
                ))}
              </nav>

              <div className="mt-6 pt-5 border-t border-slate-100">
                <p className="text-[11px] text-slate-500 mb-2">Legal or enterprise inquiry?</p>
                <a
                  href="mailto:nexus.appdevloper@gmail.com"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a7ff0] hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>nexus.appdevloper@gmail.com</span>
                </a>
              </div>
            </div>
          </aside>

          {/* Detailed Legal Content */}
          <main className="lg:col-span-8 space-y-12">
            
            {/* 1. Acceptance */}
            <section id="acceptance" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#1a7ff0]" />
                1. Acceptance of Terms
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                By accessing or using <strong className="text-slate-900">mylink</strong>, you agree to be bound by these Terms of Service 
                and our Privacy Policy. If you are entering into these terms on behalf of a company or other legal entity, you represent that 
                you have the authority to bind such entity.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                If you do not agree to all terms and conditions, you may not access or use any part of the Service.
              </p>
            </section>

            {/* 2. Description of Service */}
            <section id="service-description" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#1a7ff0]" />
                2. Description of the Service
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                mylink provides a specialized web-based productivity suite for creators and businesses building on LinkedIn, including:
              </p>
              <ul className="text-sm text-slate-600 space-y-2 list-disc pl-5">
                <li><strong className="text-slate-800">Visual Composer &amp; Live Mobile/Desktop Feed Preview:</strong> Real-time rendering of post formatting, character counts, and the fold.</li>
                <li><strong className="text-slate-800">Smart Calendar Queue:</strong> Visual scheduling engine that dispatches content to your connected LinkedIn profile.</li>
                <li><strong className="text-slate-800">AI Hook &amp; Content Architecture:</strong> Generative assistance to iterate on titles, structure, and ideas.</li>
                <li><strong className="text-slate-800">Multi-Account &amp; Workspace Management:</strong> Switching and delegating publishing across connected identities.</li>
              </ul>
            </section>

            {/* 3. Account Security */}
            <section id="account-security" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#1a7ff0]" />
                3. Account Security &amp; Credentials
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                You are responsible for maintaining the confidentiality of your workspace login credentials. 
                mylink utilizes passwordless / OAuth-based authentication (Google Sign-In and LinkedIn OAuth 2.0). 
                You agree to notify us immediately of any unauthorized use of your account.
              </p>
            </section>

            {/* 4. Acceptable Use */}
            <section id="acceptable-use" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-[#1a7ff0]" />
                4. Acceptable Use &amp; Conduct
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                mylink is engineered for high-integrity creators. You agree NOT to use the platform to:
              </p>
              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="p-3 rounded-lg bg-red-50/60 border border-red-200 text-red-900">
                  <strong>Strictly Prohibited:</strong> Publishing unlawful, harassing, defamatory, fraudulent, or hateful content.
                </div>
                <div className="p-3 rounded-lg bg-red-50/60 border border-red-200 text-red-900">
                  <strong>No Mass Spam:</strong> Executing automated spam campaigns, artificial engagement pods, or deceptive link schemes.
                </div>
                <div className="p-3 rounded-lg bg-red-50/60 border border-red-200 text-red-900">
                  <strong>No Reverse Engineering:</strong> Decompiling or attempting to extract source algorithms or proprietary prompts.
                </div>
              </div>
            </section>

            {/* 5. Subscriptions */}
            <section id="subscriptions" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-[#1a7ff0]" />
                5. Subscriptions, Pricing &amp; Cancellation
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                mylink offers Free and paid subscription tiers (including the popular <strong className="text-slate-900 font-semibold">Pro Plan at ₹299/month</strong> or ₹249/month billed annually, 
                with multi-account sharing support for up to 2 team members):
              </p>
              
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs text-slate-600">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="font-bold text-slate-900">Billing Currency</span>
                  <span>Indian Rupees (INR ₹)</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="font-bold text-slate-900">Cancellation Policy</span>
                  <span>Cancel at any time before next cycle with zero penalties (<Link href="/cancellation-policy" className="text-[#1a7ff0] underline">View Policy</Link>)</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="font-bold text-slate-900">Refund Policy</span>
                  <span>Strict no-refund policy once paid, except verified technical debit glitches (<Link href="/refund-policy" className="text-[#1a7ff0] underline">View Policy</Link>)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Payment Processor</span>
                  <span>Processed securely via PayU India with RBI and PCI-DSS Level 1 compliance</span>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                Subscription fees are non-refundable once paid due to instant digital provisioning of cloud dispatch and AI token quota.
              </p>
            </section>

            {/* 6. Intellectual Property */}
            <section id="intellectual-property" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#1a7ff0]" />
                6. Content Ownership &amp; Intellectual Property
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                <strong className="text-slate-900">Your Content Belongs to You:</strong> You retain full copyright and intellectual property rights 
                over any text, images, videos, drafts, or ideas that you create, write, or schedule through mylink.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                mylink claims no proprietary interest in your published material. You grant us solely the technical license required 
                to transmit and dispatch your posts to LinkedIn via API endpoints.
              </p>
            </section>

            {/* 7. LinkedIn API Compliance */}
            <section id="linkedin-compliance" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#1a7ff0]" />
                7. LinkedIn API Compliance &amp; Third-Party Services
              </h2>
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 leading-relaxed">
                mylink is an independent software tool and is not affiliated, endorsed, or sponsored by LinkedIn Corporation. 
                Your use of LinkedIn through mylink remains subject to the LinkedIn User Agreement and Professional Community Policies.
              </div>
            </section>

            {/* 8. Disclaimers */}
            <section id="disclaimers" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#1a7ff0]" />
                8. Disclaimer of Warranties &amp; Limitation of Liability
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed uppercase font-mono">
                THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. 
                MYLINK DOES NOT GUARANTEE SPECIFIC IMPRESSIONS, ENGAGEMENT METRICS, OR FOLLOWER GROWTH, AS ALGORITHMIC REACH IS DETERMINED 
                SOLELY BY LINKEDIN. IN NO EVENT SHALL MYLINK BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES.
              </p>
            </section>

            {/* 9. Termination */}
            <section id="termination" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-[#1a7ff0]" />
                9. Account Termination &amp; Cancellation
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                You may terminate your account at any time by navigating to your settings or contacting us. 
                We reserve the right to suspend or terminate accounts that engage in persistent platform abuse, API spamming, 
                or fraudulent payment chargebacks.
              </p>
            </section>

            {/* 10. Governing Law & Contact */}
            <section id="governing-law" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-[#1a7ff0]" />
                10. Governing Law &amp; Contact Inquiries
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                These Terms shall be governed by and construed in accordance with the laws of India. 
                Any questions, claims, or contract notices should be directed to our official operating entity:
              </p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900">This website is operated by Sangamesh K</div>
                  <div className="text-slate-500">Registered Address: Bengaluru, Karnataka, India — 560001</div>
                  <div className="text-slate-500">Official Helpline: +91 9741338102</div>
                </div>
                <a
                  href="mailto:nexus.appdevloper@gmail.com"
                  className="px-4 py-2 rounded-lg bg-[#1a7ff0] text-white font-bold hover:bg-[#1569c7] transition-all flex items-center gap-1.5 shrink-0"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>nexus.appdevloper@gmail.com</span>
                </a>
              </div>
            </section>

          </main>
        </div>
      </div>

      {/* Standard Legal Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 mylink · This website is operated by Sangamesh K · Support: +91 9741338102</p>
          <div className="flex flex-wrap items-center gap-3 font-semibold text-slate-600 text-xs">
            <Link href="/" className="hover:text-[#1a7ff0]">Home</Link>
            <Link href="/about" className="hover:text-[#1a7ff0]">About</Link>
            <Link href="/contact" className="hover:text-[#1a7ff0]">Contact</Link>
            <Link href="/refund-policy" className="hover:text-[#1a7ff0]">Refund Policy</Link>
            <Link href="/cancellation-policy" className="hover:text-[#1a7ff0]">Cancellation</Link>
            <Link href="/shipping-policy" className="hover:text-[#1a7ff0]">Shipping</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
