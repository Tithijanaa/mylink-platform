import Link from "next/link";
import {
  RotateCcw,
  ShieldAlert,
  Clock,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Mail,
  Phone,
  HelpCircle,
  FileText,
  BadgeAlert,
} from "lucide-react";

export const metadata = {
  title: "Return and Refund Policy — mylink",
  description:
    "Official Return and Refund Policy for mylink. Clear guidelines on digital SaaS purchases, no-refund policy post-activation, and PayU payment gateway dispute resolution.",
};

const SECTIONS = [
  { id: "digital-nature", label: "1. Digital SaaS & No-Refund Policy" },
  { id: "exceptions", label: "2. Technical Errors & Duplicate Debits" },
  { id: "duration", label: "3. Claim Duration & Turnaround Time" },
  { id: "mode", label: "4. Mode of Refund (PayU Gateway)" },
  { id: "cancellations", label: "5. Subscription Renewals & Cancellations" },
  { id: "disputes", label: "6. Escalation & Contact Information" },
];

export default function RefundPolicyPage() {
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
              <span className="px-3 py-1 bg-white text-[#1a7ff0] rounded-md shadow-xs">Refund Policy</span>
              <Link href="/cancellation-policy" className="px-3 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Cancellation
              </Link>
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
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-white border-b border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider mb-4">
            <RotateCcw className="h-3.5 w-3.5" />
            Merchant Policy Document
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Return and Refund Policy
          </h1>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            Please read this policy carefully prior to purchasing a paid subscription or service on mylink.
          </p>

          <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-600">
            <div>
              <span className="font-bold text-slate-900">Operated by:</span> Sangamesh K (Proprietor)
            </div>
            <div>
              <span className="font-bold text-slate-900">Registered Phone:</span> +91 9741338102
            </div>
            <div>
              <span className="font-bold text-slate-900">Last Updated:</span> October 2026
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-12">
          {/* Executive Summary Card */}
          <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#1a7ff0] text-white flex items-center justify-center shrink-0">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Important Notice Regarding Paid Purchases</h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  mylink provides cloud-hosted digital Software-as-a-Service (SaaS) tools, automated scheduling engines,
                  and instant AI credit allocation. Because digital features and AI computing resources are provisioned
                  immediately upon checkout, <strong>all transactions are strictly final and non-refundable once paid</strong>,
                  except in verified cases of technical billing failure or accidental duplicate debits.
                </p>
              </div>
            </div>
          </div>

          {/* Section 1 */}
          <section id="digital-nature" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                1
              </span>
              Digital SaaS &amp; Strict No-Refund Policy
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                By purchasing a subscription (Starter, Pro, or Custom/Teams) on <strong>mylink</strong>, you acknowledge and agree that:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  All software services, access permissions, cloud scheduling queues, and generative AI tokens are made available to
                  your account immediately upon payment confirmation.
                </li>
                <li>
                  Because access is delivered digitally and instantaneously, <strong>we do not offer returns, money-back guarantees,
                  or refunds for change of mind</strong> once payment has been completed.
                </li>
                <li>
                  No partial refunds, prorated refunds, or credits are provided for unused days, inactive accounts, or unconsumed
                  monthly AI generation quotas during an ongoing billing period.
                </li>
                <li>
                  We encourage all users to test our platform thoroughly using the <strong>Free Starter Tier</strong> prior to upgrading
                  to a paid subscription plan.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 2 */}
          <section id="exceptions" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                2
              </span>
              Technical Errors &amp; Duplicate Debits
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                In strict compliance with Reserve Bank of India (RBI) payment guidelines and PayU merchant standards,
                a full refund will be granted solely under the following verified technical circumstances:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Duplicate Transaction
                  </div>
                  <p className="text-xs text-slate-600">
                    If your bank account or card was debited more than once for a single subscription upgrade due to a network timeout
                    or gateway glitch.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Service Non-Delivery
                  </div>
                  <p className="text-xs text-slate-600">
                    If your payment was debited and confirmed by PayU, but your paid subscription tier was not activated within 24 hours
                    and our engineering team is unable to manually resolve the provisioning error.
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
              Claim Duration &amp; Turnaround Time
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-4">
              <div className="border-l-4 border-[#1a7ff0] pl-4 py-1 space-y-1 bg-blue-50/40 rounded-r-lg">
                <p className="font-bold text-slate-900">Mandatory Claim Window:</p>
                <p className="text-sm">
                  Customers must notify us of any duplicate or erroneous debit within <strong>7 days</strong> of the transaction date.
                  Claims filed beyond 7 calendar days will not be eligible for review.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <h4 className="font-bold text-slate-900">Process &amp; Timeline:</h4>
                <ol className="list-decimal pl-5 space-y-2 text-sm">
                  <li>
                    <strong>Submission:</strong> Email <code className="bg-slate-100 px-2 py-0.5 rounded text-slate-800">nexus.appdevloper@gmail.com</code> or
                    message <strong>+91 9741338102</strong> with your PayU Transaction ID, date of payment, and account email.
                  </li>
                  <li>
                    <strong>Verification (24–48 hours):</strong> Our accounts team reconciles the transaction against the PayU merchant settlement log.
                  </li>
                  <li>
                    <strong>Refund Turnaround Time:</strong> Once approved, the refund is initiated within <strong>24 hours</strong> and takes
                    between <strong>5 to 7 business days</strong> to reflect in your bank account, depending on your card issuer or banking network.
                  </li>
                </ol>
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section id="mode" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                4
              </span>
              Mode of Refund
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                In compliance with anti-money laundering (AML) and Reserve Bank of India payment gateway regulations:
              </p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <CreditCard className="h-5 w-5 text-[#1a7ff0] shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-slate-900 mb-1">Original Payment Method Only</p>
                  <p>
                    All refunds are issued exclusively via <strong>PayU</strong> back to the <strong>original source of payment</strong> (the exact same
                    Credit Card, Debit Card, Net Banking account, or UPI VPA) used to place the order. We cannot issue cash refunds, transfer to third-party accounts,
                    or alter the destination account.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section id="cancellations" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                5
              </span>
              Subscription Renewals &amp; Cancellations
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                Subscriptions may renew on a monthly or annual cycle depending on your selected billing interval:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  You may cancel your recurring plan at any moment prior to the next billing date via your{" "}
                  <Link href="/cancellation-policy" className="text-[#1a7ff0] font-semibold underline">
                    Cancellation Policy
                  </Link>{" "}
                  options or user Settings dashboard.
                </li>
                <li>
                  Upon cancellation, you will continue to have unrestricted access to all paid features until the final day of your paid cycle.
                </li>
                <li>
                  Past subscription charges incurred prior to your cancellation will not be refunded.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 6 */}
          <section id="disputes" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                6
              </span>
              Dispute Escalation &amp; Contact Details
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-4">
              <p>
                If you have an urgent inquiry or believe an incorrect charge occurred on your account, please reach out directly
                to our official billing department:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#1a7ff0] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-semibold">Support Telephone</div>
                    <a href="tel:+919741338102" className="text-sm font-bold text-slate-900 hover:text-[#1a7ff0]">
                      +91 9741338102
                    </a>
                    <div className="text-xs text-slate-500">Mon–Sat: 9:00 AM – 6:00 PM IST</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[#1a7ff0] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-semibold">Official Email</div>
                    <a href="mailto:nexus.appdevloper@gmail.com" className="text-sm font-bold text-slate-900 hover:text-[#1a7ff0]">
                      nexus.appdevloper@gmail.com
                    </a>
                    <div className="text-xs text-slate-500">Fast 24-hour turnaround</div>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-xs text-slate-500">
                <p>
                  <strong>Legal Entity:</strong> This website is operated by Sangamesh K, Registered Address: Bengaluru, Karnataka, India — 560001.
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
