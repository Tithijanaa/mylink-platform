"use client";

import { useState } from "react";
import { 
  Crown,
  Check, 
  ShieldCheck, 
  Loader2, 
  X,
  CreditCard,
  QrCode,
  Sparkles,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  triggerReason?: "credits" | "campaign" | "accounts" | "general";
}

/**
 * Premium 3D Metallic Gold Crown SVG
 */
function GoldCrown({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <div className="relative flex items-center justify-center">
      <div className="absolute w-24 h-24 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

      <svg
        viewBox="0 0 100 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="goldMetallic" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2B2" />
            <stop offset="25%" stopColor="#F5D061" />
            <stop offset="50%" stopColor="#E5B224" />
            <stop offset="75%" stopColor="#C69214" />
            <stop offset="100%" stopColor="#996F0A" />
          </linearGradient>

          <linearGradient id="goldSheen" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
            <stop offset="40%" stopColor="#FFF8DC" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#8A6305" stopOpacity="0.5" />
          </linearGradient>

          <linearGradient id="goldBevel" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#996F0A" />
            <stop offset="100%" stopColor="#5C4204" />
          </linearGradient>

          <filter id="crownShadow" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#785608" floodOpacity="0.25" />
          </filter>
        </defs>

        <path
          d="M17 66 L83 66 L80 73 L20 73 Z"
          fill="url(#goldBevel)"
          stroke="#4A3502"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        <path
          d="M16 64 L21 28 L37 45 L50 16 L63 45 L79 28 L84 64 Z"
          fill="url(#goldMetallic)"
          stroke="#5C4204"
          strokeWidth="2"
          strokeLinejoin="round"
          filter="url(#crownShadow)"
        />

        <path
          d="M17.5 62.5 L22 31 L37 46.5 L50 19 L63 46.5 L78 31 L82.5 62.5 Z"
          fill="url(#goldSheen)"
          stroke="none"
        />

        <path
          d="M16 61 L84 61 L84 65 L16 65 Z"
          fill="url(#goldMetallic)"
          stroke="#5C4204"
          strokeWidth="1.5"
        />

        <circle cx="50" cy="16" r="3" fill="#FFFBEB" stroke="#996F0A" strokeWidth="1.5" />
        <circle cx="21" cy="28" r="2.5" fill="#FFFBEB" stroke="#996F0A" strokeWidth="1.2" />
        <circle cx="79" cy="28" r="2.5" fill="#FFFBEB" stroke="#996F0A" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

// Dynamically load Razorpay SDK script
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if ((window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function UpgradeToProModal({
  isOpen,
  onClose,
  onSuccess,
  triggerReason = "general",
}: UpgradeModalProps) {
  // Payment Mode: "subscription" (Cards, Auto-Renew) or "order" (UPI, 1-Month One-Time)
  const [paymentType, setPaymentType] = useState<"subscription" | "order">("subscription");
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#F5D061", "#0a66c2", "#10B981", "#E5B224"],
      });
    } catch (e) {
      // Ignore if confetti not supported
    }
  };

  const handleRazorpayPayment = async () => {
    setLoading(true);
    setErrorMessage(null);
    setLoadingText(
      paymentType === "subscription"
        ? "Preparing Razorpay Card Subscription..."
        : "Creating Razorpay UPI Payment Order..."
    );

    try {
      // 1. Ensure Razorpay SDK script is loaded
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        throw new Error("Could not load Razorpay payment gateway. Please check your internet connection.");
      }

      // 2. Call backend to create Subscription or Order
      const res = await fetch("/api/billing/razorpay/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: paymentType,
        }),
      });

      const data = await res.json();

      // Handle unconfigured Razorpay credentials gracefully (Test Mode helper)
      if (!res.ok) {
        if (data.code === "RAZORPAY_CONFIG_MISSING") {
          const testConfirm = confirm(
            "Razorpay API Keys are not yet set in .env.local.\n\n" +
            `Plan ID is configured: ${data.planId || "plan_Trov7gmurYiAoY"}\n\n` +
            "Would you like to simulate a successful Razorpay test payment now to verify Pro activation?"
          );

          if (testConfirm) {
            setLoadingText("Activating Pro in Test Mode...");
            const captureRes = await fetch("/api/billing/capture", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                provider: "razorpay",
                payment_id: `pay_test_${Date.now()}`,
                order_id: paymentType === "order" ? `order_test_${Date.now()}` : undefined,
                subscription_id: paymentType === "subscription" ? `sub_test_${Date.now()}` : undefined,
                amount_cents: 29900,
              }),
            });

            if (captureRes.ok) {
              setSuccess(true);
              triggerConfetti();
              setTimeout(() => {
                onSuccess?.();
                onClose();
                window.location.reload();
              }, 1200);
              return;
            }
          }
          throw new Error("Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your .env.local file.");
        }
        throw new Error(data.error || "Failed to initiate payment");
      }

      setLoadingText("Opening Razorpay Checkout...");

      // 3. Configure Razorpay Checkout Modal
      const options: any = {
        key: data.key_id,
        name: data.name || "MyLink AI",
        description: data.description,
        currency: data.currency || "INR",
        prefill: data.prefill,
        theme: {
          color: "#0a66c2",
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
        handler: async function (response: any) {
          setLoading(true);
          setLoadingText("Verifying cryptographic signature & activating Pro...");

          try {
            const verifyRes = await fetch("/api/billing/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                payment_type: paymentType,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.error || "Payment verification failed");
            }

            setSuccess(true);
            triggerConfetti();

            if (typeof window !== "undefined") {
              window.dispatchEvent(new CustomEvent("billing:refresh"));
            }

            setTimeout(() => {
              onSuccess?.();
              onClose();
              window.location.reload();
            }, 1200);
          } catch (err: any) {
            setErrorMessage(err.message || "Verification failed");
            setLoading(false);
          }
        },
      };

      // Add subscription_id for Card subscriptions OR order_id for one-time orders
      if (paymentType === "subscription") {
        options.subscription_id = data.subscription_id;
      } else {
        options.order_id = data.order_id;
        options.amount = data.amount;
      }

      // 4. Launch Razorpay modal
      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.on("payment.failed", function (failResponse: any) {
        console.error("Payment failed:", failResponse.error);
        setErrorMessage(failResponse.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });

      razorpayInstance.open();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to process payment");
      setLoading(false);
    }
  };

  const getHeadline = () => {
    switch (triggerReason) {
      case "credits":
        return "Unlock Unlimited AI Post Creation";
      case "campaign":
        return "Unlock 30-Day Campaign Engine";
      case "accounts":
        return "Connect 2 Accounts with Pro";
      default:
        return "Scale Your LinkedIn Reach with Pro";
    }
  };

  const getSubhead = () => {
    switch (triggerReason) {
      case "credits":
        return "Get unlimited AI post writing, viral hook templates, and real-time mobile feed preview.";
      case "campaign":
        return "Build 30-day multi-channel campaigns with smart website scraping and automated calendar sync.";
      case "accounts":
        return "Connect up to 2 LinkedIn profiles or share your subscription seats with a co-founder.";
      default:
        return "Become a Pro member today to unlock unlimited AI writing, 2 accounts, and automated scheduling.";
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-md p-4 sm:p-6 flex min-h-screen items-center justify-center animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-sm sm:max-w-md my-auto rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-100 text-slate-900 overflow-hidden text-center animate-in zoom-in-95 duration-150"
        role="dialog"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer z-10"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {/* 3D Metallic Gold Crown Emblem */}
        <div className="pt-1 pb-2">
          <GoldCrown className="w-16 h-16 mx-auto" />
        </div>

        {/* EXCLUSIVE CREATOR PASS Black Capsule Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 text-white text-[10px] font-black uppercase tracking-widest shadow-sm mb-2.5">
          <Crown className="h-3 w-3 text-yellow-400 fill-yellow-400" />
          <span>EXCLUSIVE CREATOR PASS</span>
        </div>

        {/* Title & Subtitle */}
        <h3 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-snug">
          {getHeadline()}
        </h3>
        <p className="text-xs text-slate-500 mt-2 mb-3 leading-relaxed max-w-xs sm:max-w-sm mx-auto">
          {getSubhead()}
        </p>

        {/* Payment Method Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-3 text-left">
          <button
            type="button"
            onClick={() => setPaymentType("subscription")}
            className={`p-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex flex-col gap-0.5 border ${
              paymentType === "subscription"
                ? "bg-white text-slate-950 shadow-xs border-amber-300"
                : "text-slate-600 hover:text-slate-900 border-transparent"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <CreditCard className={`h-3.5 w-3.5 ${paymentType === "subscription" ? "text-amber-600" : "text-slate-400"}`} />
              <span className="font-extrabold text-[11px]">Card Subscription</span>
            </div>
            <span className="text-[10px] font-medium text-slate-500">Auto-renews monthly</span>
          </button>

          <button
            type="button"
            onClick={() => setPaymentType("order")}
            className={`p-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex flex-col gap-0.5 border ${
              paymentType === "order"
                ? "bg-white text-slate-950 shadow-xs border-amber-300"
                : "text-slate-600 hover:text-slate-900 border-transparent"
            }`}
          >
            <div className="flex items-center gap-1.5">
              <QrCode className={`h-3.5 w-3.5 ${paymentType === "order" ? "text-emerald-600" : "text-slate-400"}`} />
              <span className="font-extrabold text-[11px]">UPI / One-Time</span>
            </div>
            <span className="text-[10px] font-medium text-slate-500">Manual 30-day renewal</span>
          </button>
        </div>

        {/* Pricing & Features Card - Pure Luxury Gold */}
        <div className="p-4 rounded-2xl bg-gradient-to-b from-amber-50/50 via-yellow-50/20 to-white border border-yellow-500/25 shadow-2xs mb-3 text-left">
          <div className="flex items-baseline justify-between pb-3 mb-3 border-b border-amber-100/80">
            <div>
              <span className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">₹299</span>
              <span className="text-xs font-semibold text-slate-500"> / month</span>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {paymentType === "subscription" ? "Auto-Renews · Cancel Anytime" : "30-Day Access · No Autopay"}
            </span>
          </div>

          <div className="space-y-2 text-xs font-semibold text-slate-700">
            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-yellow-500/20 text-amber-800 flex items-center justify-center shrink-0">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </div>
              <span><strong>Connect 2 LinkedIn Accounts</strong> (Co-founder / 2 seats)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-yellow-500/20 text-amber-800 flex items-center justify-center shrink-0">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </div>
              <span><strong>Unlimited AI Post Writing</strong> (No 10-credit limit)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-yellow-500/20 text-amber-800 flex items-center justify-center shrink-0">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </div>
              <span><strong>30-Day Campaign Engine</strong> (Website scraper &amp; auto-save)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-yellow-500/20 text-amber-800 flex items-center justify-center shrink-0">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </div>
              <span><strong>Priority Batch Scheduler</strong> &amp; Live Mobile Preview</span>
            </div>
          </div>
        </div>

        {/* Error Alert if any */}
        {errorMessage && (
          <div className="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-left flex items-start gap-2">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Action Button - Luxury Metallic Gold */}
        <div className="space-y-2">
          <Button
            onClick={handleRazorpayPayment}
            disabled={loading || success}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-500 hover:via-yellow-400 hover:to-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-yellow-500/25 hover:shadow-yellow-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer border border-yellow-300"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
                <span className="truncate max-w-[240px]">{loadingText}</span>
              </>
            ) : success ? (
              <>
                <Check className="h-4 w-4 text-slate-950 stroke-[3]" />
                <span>Pro Activated! Refreshing workspace...</span>
              </>
            ) : (
              <>
                <Crown className="h-4 w-4 fill-slate-950 text-slate-950" />
                <span>
                  {paymentType === "subscription"
                    ? "Subscribe with Card · ₹299 / mo"
                    : "Pay with UPI · ₹299 for 30 Days"}
                </span>
              </>
            )}
          </Button>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-medium pt-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {paymentType === "subscription"
                ? "Razorpay Auto-Renewal · Bank-grade 256-bit SSL · Cancel anytime"
                : "Razorpay Secure UPI · Instant Activation · No Recurring Charges"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
