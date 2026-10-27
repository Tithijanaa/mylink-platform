import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowLeft,
  Building2,
  Send,
  HelpCircle,
  FileCheck2,
} from "lucide-react";

export const metadata = {
  title: "Contact Us — mylink",
  description:
    "Get in touch with the official mylink support team. Contact details, registered address, telephone, and customer support operating hours.",
};

export default function ContactUsPage() {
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
              <Link href="/about" className="px-2.5 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                About
              </Link>
              <span className="px-2.5 py-1 bg-white text-[#1a7ff0] rounded-md shadow-xs">Contact</span>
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
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>Official Merchant &amp; Support Verification</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 mb-4">
            Contact Customer Support
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
            Have questions about your subscription, LinkedIn integration, or billing? Reach out to our dedicated support
            team. We typically respond within 24 to 48 business hours.
          </p>

          {/* Mandatory Merchant Operating Declaration */}
          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-blue-50/80 border border-blue-200/90 text-blue-950 flex items-start gap-3.5 shadow-2xs">
            <Building2 className="h-5 w-5 text-[#1a7ff0] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold">Legal Entity &amp; Operating Disclosure</p>
              <p className="text-xs text-blue-900 mt-1 leading-relaxed">
                <strong>This website is operated by Sangamesh K</strong>. All digital SaaS subscriptions, AI post generation
                services, automated LinkedIn publishing services, and customer payments are legally billed and managed by
                Sangamesh K.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left Column: Direct Contact Information Cards */}
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950 tracking-tight">Direct Contact Details</h2>
              <p className="text-xs text-slate-500 mt-1">
                Reach out to us via telephone, email, or post for any account or billing inquiries.
              </p>
            </div>

            <div className="space-y-4">
              {/* Telephone Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1a7ff0] flex items-center justify-center shrink-0 border border-blue-100">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Phone / Mobile Number
                  </span>
                  <a
                    href="tel:+919741338102"
                    className="text-base font-bold text-slate-900 hover:text-[#1a7ff0] transition-colors"
                  >
                    +91 9741338102
                  </a>
                  <p className="text-xs text-slate-500">Available Monday through Saturday for voice &amp; WhatsApp inquiries.</p>
                </div>
              </div>

              {/* Email Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Customer Support Email
                  </span>
                  <a
                    href="mailto:nexus.appdevloper@gmail.com"
                    className="text-base font-bold text-slate-900 hover:text-[#1a7ff0] transition-colors"
                  >
                    nexus.appdevloper@gmail.com
                  </a>
                  <p className="text-xs text-slate-500">Fast email response within 24–48 hours for billing &amp; technical help.</p>
                </div>
              </div>

              {/* Registered Address Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Registered Operating Address
                  </span>
                  <p className="text-sm font-bold text-slate-900">Sangamesh K</p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Bengaluru, Karnataka, India — 560001
                  </p>
                  <p className="text-[11px] text-slate-400 italic">
                    Registered address matching PAN &amp; Aadhaar compliance records.
                  </p>
                </div>
              </div>

              {/* Operating Hours Card */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
                  <Clock className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Customer Support Hours
                  </span>
                  <p className="text-sm font-bold text-slate-900">
                    Monday to Saturday: 9:00 AM – 6:00 PM IST
                  </p>
                  <p className="text-xs text-slate-500">
                    Closed on Sundays and Indian National Gazetted Holidays.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Send a Message Form */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-xl font-extrabold text-slate-950 tracking-tight">Send Us a Direct Message</h2>
              <p className="text-xs text-slate-500">
                Fill in the form below and our customer support team will get back to you promptly.
              </p>
            </div>

            <form
              action="mailto:nexus.appdevloper@gmail.com"
              method="GET"
              encType="text/plain"
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a7ff0] focus:ring-1 focus:ring-[#1a7ff0] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Your Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a7ff0] focus:ring-1 focus:ring-[#1a7ff0] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Topic / Subject</label>
                <select
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a7ff0] focus:ring-1 focus:ring-[#1a7ff0] transition-colors bg-white cursor-pointer"
                >
                  <option value="Billing & Subscription Support">Billing &amp; Subscription Support (₹299/mo Pro Plan)</option>
                  <option value="Technical Issue or Bug">Technical Issue or Bug</option>
                  <option value="LinkedIn OAuth Integration">LinkedIn OAuth Integration</option>
                  <option value="Duplicate Payment Inquiry">Duplicate Payment Inquiry</option>
                  <option value="General Question">General Question</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Your Message</label>
                <textarea
                  rows={4}
                  required
                  placeholder="How can we assist you with mylink today?"
                  className="w-full p-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a7ff0] focus:ring-1 focus:ring-[#1a7ff0] transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#1a7ff0] hover:bg-[#1569c7] text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Submit Customer Inquiry</span>
              </button>
            </form>

            <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>We never share your contact details. Responses sent via encrypted email.</span>
            </div>
          </div>
        </div>

        {/* Quick Links to Mandatory Policy Tabs */}
        <section className="mt-16 pt-10 border-t border-slate-200">
          <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1a7ff0]">Policy Compliance Directory</span>
            <h3 className="text-xl font-extrabold text-slate-900">Official Operating Policies</h3>
            <p className="text-xs text-slate-500">
              Review our terms, service delivery timelines, cancellation guidelines, and refund clauses.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <Link
              href="/about"
              className="p-4 rounded-xl bg-white border border-slate-200 hover:border-[#1a7ff0] hover:shadow-xs transition-all block group"
            >
              <span className="text-xs font-bold text-slate-900 group-hover:text-[#1a7ff0]">About Us →</span>
              <span className="text-[11px] text-slate-500 block mt-1">Company overview</span>
            </Link>
            <Link
              href="/refund-policy"
              className="p-4 rounded-xl bg-white border border-slate-200 hover:border-[#1a7ff0] hover:shadow-xs transition-all block group"
            >
              <span className="text-xs font-bold text-slate-900 group-hover:text-[#1a7ff0]">Refund Policy →</span>
              <span className="text-[11px] text-slate-500 block mt-1">Duration &amp; refund mode</span>
            </Link>
            <Link
              href="/cancellation-policy"
              className="p-4 rounded-xl bg-white border border-slate-200 hover:border-[#1a7ff0] hover:shadow-xs transition-all block group"
            >
              <span className="text-xs font-bold text-slate-900 group-hover:text-[#1a7ff0]">Cancellation →</span>
              <span className="text-[11px] text-slate-500 block mt-1">Self-service cancellation</span>
            </Link>
            <Link
              href="/shipping-policy"
              className="p-4 rounded-xl bg-white border border-slate-200 hover:border-[#1a7ff0] hover:shadow-xs transition-all block group"
            >
              <span className="text-xs font-bold text-slate-900 group-hover:text-[#1a7ff0]">Shipping Policy →</span>
              <span className="text-[11px] text-slate-500 block mt-1">Instant digital delivery</span>
            </Link>
          </div>
        </section>
      </main>

      {/* Simple Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <p>© 2026 mylink. This website is operated by Sangamesh K. All rights reserved.</p>
      </footer>
    </div>
  );
}
