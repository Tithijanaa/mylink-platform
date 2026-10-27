import Link from "next/link";
import { 
  ShieldCheck, 
  Lock, 
  EyeOff, 
  KeyRound, 
  Database, 
  ArrowLeft, 
  Mail, 
  FileText, 
  Server, 
  CheckCircle2, 
  AlertTriangle 
} from "lucide-react";

export const metadata = {
  title: "Privacy Policy — mylink",
  description: "Learn how mylink collects, encrypts, and handles your data and LinkedIn account credentials with zero scrapers and official API integrations.",
};

const SECTIONS = [
  { id: "introduction", label: "1. Overview & Commitment" },
  { id: "linkedin-api", label: "2. Official LinkedIn API & Zero Scrapers" },
  { id: "data-collected", label: "3. Information We Collect" },
  { id: "data-usage", label: "4. How We Use Your Data" },
  { id: "security", label: "5. Encryption & Security Standards" },
  { id: "third-parties", label: "6. Third-Party Processors" },
  { id: "retention", label: "7. Data Retention & Deletion Rights" },
  { id: "user-rights", label: "8. GDPR & Global Privacy Rights" },
  { id: "contact", label: "9. Contact & Data Protection Officer" },
];

export default function PrivacyPolicyPage() {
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
              <span className="px-2.5 py-1 bg-white text-[#1a7ff0] rounded-md shadow-xs">Privacy</span>
              <Link href="/terms" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">Terms</Link>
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
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Showcase Legal &amp; Data Compliance</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 mb-4">
            Privacy Policy
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
            We built <strong className="text-slate-900 font-semibold">mylink</strong> with privacy-first architecture. 
            We interact strictly through official LinkedIn OAuth 2.0 endpoints, never store passwords, and never run unsafe background scrapers.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-md">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Effective: October 2026
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-md">
              Version: 2.4 (Enterprise Standard)
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-md">
              Data Controller: mylink OS Team
            </span>
          </div>

          {/* Quick Pillar Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-[#1a7ff0]/40 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1a7ff0] flex items-center justify-center mb-3">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 mb-1">0% Scraping</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Zero headless browsers or unauthorized scrapers that put your account at risk.
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-[#1a7ff0]/40 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                <Lock className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 mb-1">AES-256 Encryption</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tokens and secrets encrypted at rest using industry-standard Galois/Counter Mode.
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-[#1a7ff0]/40 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                <EyeOff className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 mb-1">No Passwords Saved</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Authentication occurs directly on Google and LinkedIn login dialogs.
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-[#1a7ff0]/40 transition-colors">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                <Database className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 mb-1">Instant Data Purge</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Revoke permissions and purge drafts, schedule history, and tokens on demand.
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
                Document Contents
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
                <p className="text-[11px] text-slate-500 mb-2">Have a privacy question?</p>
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
            
            {/* 1. Introduction */}
            <section id="introduction" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#1a7ff0]" />
                1. Overview &amp; Commitment
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                This Privacy Policy describes how <strong className="text-slate-900">mylink</strong> (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) operates 
                the LinkedIn Content Operating System web application, APIs, and associated services (collectively, the &quot;Service&quot;).
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                We believe content creators, founders, and marketing teams should have powerful scheduling tools without sacrificing account safety. 
                We pledge total transparency: we do not sell your personal data, we do not train external public AI foundation models on your private drafts, 
                and we never share your audience information with data brokers.
              </p>
            </section>

            {/* 2. Official LinkedIn API */}
            <section id="linkedin-api" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#1a7ff0]" />
                2. Official LinkedIn API &amp; Zero Unauthorized Scrapers
              </h2>
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 leading-relaxed flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#1a7ff0] shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold block mb-1">LinkedIn API v2 Compliant Integration</strong>
                  mylink connects directly to LinkedIn using official OAuth 2.0 consumer applications registered in the LinkedIn Developer Portal. 
                  We adhere strictly to LinkedIn&apos;s Developer Terms of Use, API Policy, and Member Protection Guidelines.
                </div>
              </div>
              <ul className="text-sm text-slate-600 space-y-2.5 list-disc pl-5">
                <li><strong className="text-slate-800">No Headless Automation:</strong> We never inject scripts into your browser session or simulate robotic clicks.</li>
                <li><strong className="text-slate-800">Explicit Permissions:</strong> We only request standard scopes (<code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">w_member_social</code>, <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">openid</code>, <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">profile</code>, <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">email</code>) that you explicitly approve.</li>
                <li><strong className="text-slate-800">Official Webhook Updates:</strong> Post publishing notifications and delivery receipts are exchanged via official HTTPS REST webhooks.</li>
              </ul>
            </section>

            {/* 3. Information We Collect */}
            <section id="data-collected" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Database className="h-5 w-5 text-[#1a7ff0]" />
                3. Information We Collect
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                We only gather information necessary to provide, optimize, and bill for our content creation platform:
              </p>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-700 bg-slate-50">
                      <th className="py-2.5 px-3 font-semibold">Category</th>
                      <th className="py-2.5 px-3 font-semibold">Examples</th>
                      <th className="py-2.5 px-3 font-semibold">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-900">Account Credentials</td>
                      <td className="py-2.5 px-3">Email address, workspace name, avatar</td>
                      <td className="py-2.5 px-3">Identity management &amp; workspace setup</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-900">LinkedIn OAuth Tokens</td>
                      <td className="py-2.5 px-3">Encrypted OAuth refresh &amp; access tokens</td>
                      <td className="py-2.5 px-3">Scheduled dispatching on your behalf</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-900">Content &amp; Drafts</td>
                      <td className="py-2.5 px-3">Post copies, media attachments, schedule times</td>
                      <td className="py-2.5 px-3">Queue orchestration &amp; live preview rendering</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-medium text-slate-900">Billing Information</td>
                      <td className="py-2.5 px-3">Subscription tier, customer token (Stripe)</td>
                      <td className="py-2.5 px-3">Payment processing (we never see card numbers)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* 4. How We Use Data */}
            <section id="data-usage" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Server className="h-5 w-5 text-[#1a7ff0]" />
                4. How We Use Your Data
              </h2>
              <div className="space-y-3 text-sm text-slate-600">
                <p>We process your data strictly to execute the core features you request:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                    <span className="font-bold text-xs text-slate-900 block mb-1">Queue Dispatch</span>
                    <span className="text-xs text-slate-500">Publishing your planned posts at your designated calendar slot.</span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                    <span className="font-bold text-xs text-slate-900 block mb-1">AI Assistant Generation</span>
                    <span className="text-xs text-slate-500">Generating hook alternatives and post reformulations using your prompts.</span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                    <span className="font-bold text-xs text-slate-900 block mb-1">Live Feed Preview</span>
                    <span className="text-xs text-slate-500">Accurately calculating the 3-line &quot;see more&quot; fold on desktop &amp; mobile.</span>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                    <span className="font-bold text-xs text-slate-900 block mb-1">Security &amp; Abuse Prevention</span>
                    <span className="text-xs text-slate-500">Monitoring rate limits and detecting abnormal API token usage.</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 5. Encryption & Security */}
            <section id="security" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Lock className="h-5 w-5 text-[#1a7ff0]" />
                5. Encryption &amp; Security Standards
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Security is foundational to our architecture. We employ bank-grade protective controls:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <strong className="block text-slate-900 font-semibold mb-1">Data in Transit</strong>
                  <p className="text-slate-500">Enforced TLS 1.3 encryption across all client-to-server and server-to-API communication channels.</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <strong className="block text-slate-900 font-semibold mb-1">Data at Rest</strong>
                  <p className="text-slate-500">AES-256-GCM symmetric encryption for all API tokens, client secrets, and sensitive tokens.</p>
                </div>
              </div>
            </section>

            {/* 6. Third Parties */}
            <section id="third-parties" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[#1a7ff0]" />
                6. Third-Party Sub-processors
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                We contract with trusted infrastructure providers who meet ISO 27001 or SOC 2 compliance:
              </p>
              <ul className="text-xs text-slate-600 space-y-2 list-disc pl-5">
                <li><strong className="text-slate-800">LinkedIn Corporation:</strong> OAuth provider and publishing platform endpoint.</li>
                <li><strong className="text-slate-800">Google Cloud / Firebase:</strong> Authentication infrastructure, secure identity tokens, and database hosting.</li>
                <li><strong className="text-slate-800">Stripe / Payment Gateway:</strong> PCI-DSS Level 1 certified billing and subscription processing.</li>
                <li><strong className="text-slate-800">Vercel:</strong> Edge CDN routing and serverless function compute.</li>
              </ul>
            </section>

            {/* 7. Retention & Deletion */}
            <section id="retention" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Database className="h-5 w-5 text-[#1a7ff0]" />
                7. Data Retention &amp; Deletion Rights
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                We store your drafts and queue items as long as your workspace remains active. 
                If you choose to delete your account or unlink your LinkedIn profile:
              </p>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  Upon clicking &quot;Disconnect Account&quot; or requesting workspace deletion, 
                  your encrypted OAuth tokens are immediately destroyed, and scheduled jobs are cancelled. 
                  Archived post copies are purged within 30 days.
                </p>
              </div>
            </section>

            {/* 8. User Rights */}
            <section id="user-rights" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-[#1a7ff0]" />
                8. GDPR, CCPA &amp; Global Privacy Rights
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Regardless of your country of residence, you have full authority over your data:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Right to Access</span>
                  <span className="text-slate-500">Request a full copy of your post history and profile metadata.</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Right to Rectify</span>
                  <span className="text-slate-500">Update inaccurate personal profile information at any moment.</span>
                </div>
                <div className="p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">Right to Erasure</span>
                  <span className="text-slate-500">Request total permanent deletion (&quot;Right to be forgotten&quot;).</span>
                </div>
              </div>
            </section>

            {/* 9. Contact */}
            <section id="contact" className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Mail className="h-5 w-5 text-[#1a7ff0]" />
                9. Contact &amp; Data Protection Officer
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                If you have questions about this policy, or wish to exercise your data rights, 
                please reach out directly to our Data Protection Lead:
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
