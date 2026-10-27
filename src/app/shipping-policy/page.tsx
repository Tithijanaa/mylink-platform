import Link from "next/link";
import {
  Truck,
  Zap,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Mail,
  Phone,
  FileText,
  ShieldCheck,
  Send,
  Cloud,
} from "lucide-react";

export const metadata = {
  title: "Shipping and Delivery Policy — mylink",
  description:
    "Official Shipping and Delivery Policy for mylink. Details regarding 100% digital service delivery, automated provisioning duration, and digital invoicing.",
};

const SECTIONS = [
  { id: "digital-service", label: "1. Pure Digital Service (No Physical Shipping)" },
  { id: "delivery-duration", label: "2. Delivery Duration & Method" },
  { id: "shipping-charges", label: "3. Shipping & Delivery Charges" },
  { id: "confirmation", label: "4. Digital Invoicing & Confirmation" },
  { id: "delays", label: "5. Resolution for Delivery Delays" },
  { id: "contact", label: "6. Customer Support Contact" },
];

export default function ShippingPolicyPage() {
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
              <Link href="/cancellation-policy" className="px-3 py-1 text-slate-600 hover:text-slate-900 transition-colors">
                Cancellation
              </Link>
              <span className="px-3 py-1 bg-white text-[#1a7ff0] rounded-md shadow-xs">Shipping</span>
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-4">
            <Truck className="h-3.5 w-3.5" />
            Service Fulfillment Document
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Shipping and Delivery Policy
          </h1>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            Information regarding service fulfillment, automated digital provisioning duration, and invoice delivery for mylink subscribers.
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
          {/* Executive Highlight */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Cloud className="h-5 w-5" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">100% Digital Delivery Architecture</h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  mylink is a cloud-hosted Software-as-a-Service (SaaS) platform. All features, subscription upgrades,
                  and AI post generation capabilities are delivered electronically over the internet. <strong>No physical
                  goods, parcels, or paper packages are shipped or physically delivered</strong> to customer addresses.
                </p>
              </div>
            </div>
          </div>

          {/* Section 1 */}
          <section id="digital-service" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                1
              </span>
              Pure Digital Service (No Physical Shipping)
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                When you sign up for or purchase a subscription on <strong>mylink</strong>:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  All access is provided through secure online login at <Link href="https://mylink.com" className="text-[#1a7ff0] underline">mylink</Link>.
                </li>
                <li>
                  There are no physical shipments, postal packages, courier handoffs, or customs procedures involved.
                </li>
                <li>
                  Customers only require a web browser and internet connection to access the full suite of tools.
                </li>
              </ul>
            </div>
          </section>

          {/* Section 2 */}
          <section id="delivery-duration" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                2
              </span>
              Delivery Duration &amp; Method
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-4">
              <div className="border-l-4 border-emerald-500 pl-4 py-1 space-y-1 bg-emerald-50/40 rounded-r-lg">
                <p className="font-bold text-slate-900">Standard Delivery Timeline:</p>
                <p className="text-sm">
                  Service provisioning is <strong>instantaneous</strong> upon successful payment verification by our payment gateway
                  partner PayU (typically between <strong>0 to 15 minutes</strong>).
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">Fulfillment Flow:</h4>
                <ol className="list-decimal pl-5 space-y-2 text-sm">
                  <li>
                    <strong>Payment Confirmation:</strong> As soon as your transaction is approved by your bank and PayU, an automated
                    webhook reconciles your account.
                  </li>
                  <li>
                    <strong>Immediate Account Upgrade:</strong> Your account tier updates in real-time, unlocking higher queue limits,
                    additional LinkedIn profile connections, and generative AI tokens without requiring a manual refresh.
                  </li>
                  <li>
                    <strong>Email Notification:</strong> A transaction confirmation receipt with digital invoice details is delivered
                    to your registered email address within <strong>5 minutes</strong>.
                  </li>
                </ol>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section id="shipping-charges" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                3
              </span>
              Shipping &amp; Delivery Charges
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                Because all services are provisioned digitally over cloud servers:
              </p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span className="text-sm font-semibold text-slate-900">
                  Shipping Cost: ₹0 (Free electronic delivery for all plans and regions)
                </span>
              </div>
              <p className="text-xs text-slate-500">
                You will never be charged any shipping, handling, or packaging surcharges at checkout.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section id="confirmation" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                4
              </span>
              Digital Invoicing &amp; Confirmation
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                Every transaction processed via PayU generates an official digital tax invoice containing:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                <li>Unique PayU Payment Transaction Reference ID</li>
                <li>Customer name, registered email, and billing address</li>
                <li>Product name, subscription period, and price in Indian Rupees (INR)</li>
                <li>Merchant legal entity name: <strong>Sangamesh K</strong></li>
              </ul>
              <p className="text-sm">
                You can download historical invoices at any time from your account settings under the Billing section.
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section id="delays" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                5
              </span>
              Resolution for Delivery Delays
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-3">
              <p>
                In rare events where your bank account is debited but you do not experience automated feature activation
                within <strong>15 minutes</strong> (often caused by intermittent inter-bank settlement delays):
              </p>
              <ol className="list-decimal pl-5 space-y-2 text-sm">
                <li>Check your registered email spam or junk folder for the PayU payment confirmation.</li>
                <li>
                  If confirmation was received but features remain locked, contact our priority helpdesk at{" "}
                  <strong>+91 9741338102</strong> or email <code className="bg-slate-100 px-2 py-0.5 rounded text-slate-800">nexus.appdevloper@gmail.com</code>.
                </li>
                <li>
                  Our engineering team guarantees manual investigation and account activation within <strong>2 to 4 business hours</strong>.
                </li>
              </ol>
            </div>
          </section>

          {/* Section 6 */}
          <section id="contact" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-slate-100 text-[#1a7ff0] text-sm font-bold flex items-center justify-center">
                6
              </span>
              Customer Support Contact
            </h2>
            <div className="text-slate-600 text-sm sm:text-base leading-relaxed space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500 uppercase font-bold">Helpline Telephone</div>
                  <a href="tel:+919741338102" className="text-base font-extrabold text-slate-900 hover:text-[#1a7ff0]">
                    +91 9741338102
                  </a>
                  <div className="text-xs text-slate-500 mt-1">Mon–Sat: 9:00 AM – 6:00 PM IST</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500 uppercase font-bold">Official Support Email</div>
                  <a href="mailto:nexus.appdevloper@gmail.com" className="text-base font-extrabold text-slate-900 hover:text-[#1a7ff0]">
                    nexus.appdevloper@gmail.com
                  </a>
                  <div className="text-xs text-slate-500 mt-1">24-hour response SLA</div>
                </div>
              </div>

              <div className="pt-2 text-xs text-slate-500">
                <p>
                  <strong>Legal Entity:</strong> This website is operated by Sangamesh K · Registered Address: Bengaluru, Karnataka, India — 560001.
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
