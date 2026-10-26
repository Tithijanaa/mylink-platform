"use client";

import { ShieldCheck, Sparkles, LogOut, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface ReviewerBannerProps {
  reviewerName?: string;
}

export function ReviewerBanner({ reviewerName }: ReviewerBannerProps) {
  const router = useRouter();
  const supabase = createClient();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/review-login");
    router.refresh();
  };

  const openPricingModal = () => {
    // Triggers custom event to open upgrade modal from header
    window.dispatchEvent(new CustomEvent("open:upgrade-modal"));
  };

  return (
    <aside
      aria-label="Compliance Reviewer Sandbox Notice"
      className="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white px-4 py-2.5 border-b border-indigo-700/50 shadow-md flex flex-wrap items-center justify-between gap-3 text-xs"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center justify-center p-1 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <div>
          <span className="font-bold text-indigo-200 uppercase tracking-wide text-[10px] mr-2 px-2 py-0.5 rounded bg-indigo-500/20 border border-indigo-400/30">
            Razorpay Compliance Mode
          </span>
          <span className="text-slate-300 font-medium">
            Logged in as <strong className="text-white">{reviewerName || "Compliance Auditor"}</strong>. Viewing sandboxed demo analytics & ₹299/mo Pro features.
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={openPricingModal}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>View ₹299/mo Plan</span>
        </button>

        <button
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 font-medium transition-all active:scale-95 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Exit Review</span>
        </button>
      </div>
    </aside>
  );
}
