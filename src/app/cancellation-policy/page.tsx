import Link from "next/link";
import {
  Ban,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Mail,
  Phone,
  Settings,
  ShieldCheck,
  Calendar,
  HelpCircle,
} from "lucide-react";

export const metadata = {
  title: "Cancellation Policy — mylink",
  description:
    "Official Cancellation Policy for mylink. Step-by-step instructions for subscription cancellation, renewal terms, and processing duration.",
};

const SECTIONS = [
  { id: "overview", label: "1. Policy Overview" },
  { id: "how-to-cancel", label: "2. How to Cancel Your Subscription" },
  { id: "duration", label: "3. Cancellation Duration & Effective Date" },
  { id: "post-cancellation", label: "4. Access After Cancellation" },
  { id: "no-fees", label: "5. Zero Cancellation Fees" },
  { id: "contact", label: "6. Support & Inquiries" },
];

export default function CancellationPolicyPage() {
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
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                mylink<span className="text-[#1a7ff0]">.</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-1 text-xs font-semibold">
              <Link href="/refund-policy" className="px-3 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Refunds
              </Link>
              <span className="px-3 py-1 bg-white text-[#1a7ff0] rounded-md shadow-xs">Cancellation</span>
              <Link href="/shipping-policy" className="px-3 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Shipping
              </Link>
              <Link href="/contact" className="px-3 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Contact
              </Link>
            </div>
            <Link
              href="/login"
              className="px-4 py-2 text-xs sm:text-sm font-bold bg-[#1a7ff0] hover:bg-[#1466c4] text-white rounded-lg shadow-sm transition-all"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-white border-b border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1a7ff0] text-xs font-bold uppercase tracking-wider mb-4">
            <Ban className="h-3.5 w-3.5" />
            Subscription Guidelines
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Cancellation Policy
          </h1>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            Understand how subscription cancellations work, processing duration, and your rights as a mylink subscriber.
          </p>

          <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-600">
            <div>
              <span className="font-bold text-slate-900">Operated by:</span> Sangamesh K (Proprietor)
            </div>
            <div>
              <span className="font-bold text-slate-900">Support Contact:</span> +91 9741338102
            </div>
            <div>
              <span className="font-bold text-slate-900">Effective Date:</span> October 2026
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-12">
          {/* Section 1 */}
          <section id="overview" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                1
              </span>
              Policy Overview
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                At <strong>mylink</strong>, we believe in complete creator freedom and transparency. We do not lock you into
                onerous long-term contracts. You are free to cancel your active paid plan (Pro or Custom/Teams) at any time.
              </p>
              <p>
                Once cancelled, your plan will not automatically renew at the next billing cycle, and no further charges
                will be initiated against your payment card, UPI mandate, or net banking account.
              </p>
            </div>
          </section>

          {/* Section 2 */}
          <section id="how-to-cancel" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                2
              </span>
              How to Cancel Your Subscription
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-4">
              <p>You can cancel your subscription through either of the following two quick methods:</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Settings className="h-5 w-5 text-[#1a7ff0]" />
                    Method A: Self-Service (Instant)
                  </div>
                  <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm text-slate-600">
                    <li>Log in to your account at <Link href="/login" className="text-[#1a7ff0] underline">mylink</Link>.</li>
                    <li>Navigate to <strong>Settings &gt; Billing &amp; Subscription</strong>.</li>
                    <li>Click on <strong>&quot;Cancel Subscription&quot;</strong> and confirm your request.</li>
                    <li>You will receive an immediate confirmation on-screen and via email.</li>
                  </ol>
                </div>

                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Mail className="h-5 w-5 text-[#1a7ff0]" />
                    Method B: Support Assisted
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Prefer our team to handle it? Simply send an email from your registered account to{" "}
                    <code className="bg-white px-2 py-0.5 rounded text-slate-800 font-semibold border border-slate-200">nexus.appdevloper@gmail.com</code>{" "}
                    or WhatsApp <strong>+91 9741338102</strong> with the subject <em>&quot;Subscription Cancellation Request&quot;</em>.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section id="duration" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                3
              </span>
              Cancellation Duration &amp; Effective Date
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Self-Service Duration:</strong> Instantaneous (0 minutes). Automated cancellation updates our system and payment gateway immediately.
                </li>
                <li>
                  <strong>Support-Assisted Duration:</strong> Within <strong>24 to 48 business hours</strong> of receiving your email or WhatsApp notification.
                </li>
                <li>
                  <strong>Effective Date of Cancellation:</strong> The cancellation takes effect at the expiration of your current active billing cycle
                  (whether monthly or yearly).
                </li>
                <li>
                  <strong>Timing of Request:</strong> To avoid being charged for the next billing cycle, cancellation requests must be submitted at least
                  <strong> 24 hours prior</strong> to the scheduled renewal date.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 4 */}
          <section id="post-cancellation" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                4
              </span>
              Access After Cancellation
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>When you cancel your paid subscription:</p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                  <p className="text-sm">
                    <strong>Retain Access until Cycle End:</strong> You retain full access to all Pro features (connected LinkedIn accounts,
                    scheduling queue, and post composer) until the final day of your current paid term.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                  <p className="text-sm">
                    <strong>Graceful Transition to Free Starter:</strong> At the conclusion of your billing cycle, your account automatically
                    transitions to the Free Starter Tier. Your historical drafts and published post logs will remain accessible.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-1 shrink-0" />
                  <p className="text-sm">
                    <strong>Optional Data Deletion:</strong> If you wish to delete your account and all stored LinkedIn tokens permanently,
                    you can trigger an account purge at any time from your settings or by writing to support.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section id="no-fees" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                5
              </span>
              Zero Cancellation Fees
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                There are absolutely <strong>zero hidden fees, penalties, or administrative charges</strong> for cancelling your subscription.
                You only pay for the billing periods you intentionally subscribed for.
              </p>
              <p className="text-xs text-slate-500">
                Please note: As detailed in our{" "}
                <Link href="/refund-policy" className="text-[#1a7ff0] underline font-semibold">
                  Return &amp; Refund Policy
                </Link>
                , cancelling a subscription does not entitle the subscriber to a refund of previous fees already billed.
              </p>
            </div>
          </section>

          {/* Section 6 */}
          <section id="contact" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                6
              </span>
              Official Support Contact
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-4">
              <p>
                Need assistance with your cancellation or have questions about billing? Contact our dedicated support desk:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500 uppercase font-bold">Helpline Telephone</div>
                  <a href="tel:+919741338102" className="text-base font-extrabold text-slate-900 hover:text-[#1a7ff0]">
                    +91 9741338102
                  </a>
                  <div className="text-xs text-slate-500 mt-1">Available Mon–Sat: 9:00 AM – 6:00 PM IST</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500 uppercase font-bold">Customer Email</div>
                  <a href="mailto:nexus.appdevloper@gmail.com" className="text-base font-extrabold text-slate-900 hover:text-[#1a7ff0]">
                    nexus.appdevloper@gmail.com
                  </a>
                  <div className="text-xs text-slate-500 mt-1">Written replies within 24–48 hours</div>
                </div>
              </div>

              <div className="pt-2 text-xs text-slate-500">
                <p>
                  <strong>Legal Entity:</strong> This website is operated by Sangamesh K · Bengaluru, Karnataka, India — 560001.
                </p>
              </div>
            </div>
          </section>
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
