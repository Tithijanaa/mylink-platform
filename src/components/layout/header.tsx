"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Sparkles,
  Crown,
  Plus,
  Globe,
  ChevronDown,
  Settings,
  Users2,
  LogOut,
  Loader2,
  Zap,
  ShieldCheck,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { GoogleIcon } from "@/components/ui/google-icon";
import { createClient } from "@/lib/supabase/client";
import { UpgradeToProModal } from "@/components/billing/upgrade-modal";

export function Header({
  userName = "Creator",
  workspaceName = "Personal Workspace",
  avatarUrl,
  userEmail,
}: {
  userName?: string;
  workspaceName?: string;
  avatarUrl?: string | null;
  userEmail?: string | null;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  // Live billing & credit state
  const [billing, setBilling] = useState<{
    plan: "free" | "pro";
    creditsRemaining: number;
    aiCreditsUsed: number;
    aiCreditsLimit: number;
    canUseCampaigns: boolean;
  }>({
    plan: "free",
    creditsRemaining: 10,
    aiCreditsUsed: 0,
    aiCreditsLimit: 10,
    canUseCampaigns: false,
  });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const fetchBilling = useCallback(async () => {
    try {
      const res = await fetch("/api/billing/status");
      if (res.ok) {
        const data = await res.json();
        setBilling(data);
      }
    } catch (e) {
      console.warn("Could not load header billing status:", e);
    }
  }, []);

  useEffect(() => {
    fetchBilling();

    const handleRefresh = () => fetchBilling();
    const handleOpenModal = () => setShowUpgradeModal(true);
    window.addEventListener("billing:refresh", handleRefresh);
    window.addEventListener("open:upgrade-modal", handleOpenModal);
    window.addEventListener("focus", handleRefresh);
    return () => {
      window.removeEventListener("billing:refresh", handleRefresh);
      window.removeEventListener("open:upgrade-modal", handleOpenModal);
      window.removeEventListener("focus", handleRefresh);
    };

  }, [fetchBilling]);

  // Close dropdown on click outside or Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    }

    if (profileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  // Robust Sign Out handler
  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Sign out notice:", err);
    } finally {
      // Hard redirect to clear all in-memory React and Server Component states
      window.location.href = "/login";
    }
  };

  return (
    <header className="h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30">
      {/* Workspace indicator */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-xs">
          <Globe className="h-3.5 w-3.5 text-blue-600" />
          <span className="truncate max-w-[180px]">{workspaceName}</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Real-Time Credit Meter & Pro Badge */}
        {billing.plan === "pro" ? (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 text-emerald-900 text-xs font-bold shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600 fill-emerald-500/30" />
            <span className="hidden sm:inline">Pro Member ·</span>
            <span>Unlimited AI</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowUpgradeModal(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 via-yellow-50/80 to-amber-50 hover:from-amber-100 hover:to-yellow-100 text-amber-950 border border-yellow-300/80 text-xs font-bold transition-all shadow-xs cursor-pointer group"
              title="Click to view credits & upgrade"
            >
              <Zap className="h-3.5 w-3.5 text-amber-600 fill-amber-500 group-hover:scale-115 transition-transform" />
              <span>{billing.creditsRemaining} / {billing.aiCreditsLimit}</span>
              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-yellow-200/90 text-amber-950 hidden sm:inline">
                Credits
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowUpgradeModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-500 hover:via-yellow-400 hover:to-amber-600 text-slate-950 text-xs font-black shadow-xs shadow-yellow-500/20 hover:shadow-md hover:scale-[1.03] active:scale-95 transition-all cursor-pointer border border-yellow-300/90"
            >
              <Crown className="h-3.5 w-3.5 fill-slate-950 text-slate-950" />
              <span>Upgrade Pro (₹299)</span>
            </button>
          </div>
        )}

        <div className="h-4 w-[1px] bg-slate-200 mx-1" />

        {/* User Profile Trigger & Dropdown Menu */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200/80 text-left focus:outline-none"
            aria-expanded={profileOpen}
            aria-label="User profile menu"
          >
            <div className="relative">
              <Avatar
                src={avatarUrl}
                alt={userName}
                fallback={userName.slice(0, 2).toUpperCase()}
                className="h-8 w-8 ring-2 ring-blue-500/20 shadow-xs"
              />
              <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-white" />
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">
                {userName}
              </p>
              <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <span>Active</span>
              </p>
            </div>

            <ChevronDown
              className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                profileOpen ? "rotate-180 text-slate-600" : ""
              }`}
            />
          </button>

          {/* Interactive Profile Dropdown Card */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 z-50">
              {/* Profile Card Header */}
              <div className="p-4 bg-gradient-to-br from-slate-50 to-blue-50/30 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={avatarUrl}
                    alt={userName}
                    fallback={userName.slice(0, 2).toUpperCase()}
                    className="h-11 w-11 ring-2 ring-blue-500/25 shadow-xs"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {userName}
                    </p>
                    <p className="text-xs text-slate-500 truncate" title={userEmail || ""}>
                      {userEmail || "Signed In"}
                    </p>
                    <div className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-blue-50 text-[10px] font-semibold text-[#0a66c2] border border-blue-200/50">
                      <GoogleIcon className="h-2.5 w-2.5" />
                      <span>Google Verified</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Workspace details banner */}
              <div className="px-4 py-2.5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-slate-600 truncate">
                  <Globe className="h-3 w-3 text-slate-400 shrink-0" />
                  <span className="truncate max-w-[150px] font-medium">
                    {workspaceName}
                  </span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                  billing.plan === "pro"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-blue-50 text-blue-700 border border-blue-200"
                }`}>
                  {billing.plan === "pro" ? "Pro Member" : `${billing.creditsRemaining} Free Credits`}
                </span>
              </div>

              {/* Quick Navigation Links */}
              <div className="p-2 space-y-0.5 text-xs">
                <Link
                  href="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium transition-colors"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  <span>Profile &amp; Settings</span>
                </Link>

                <Link
                  href="/accounts"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium transition-colors"
                >
                  <Users2 className="h-4 w-4 text-slate-400" />
                  <span>LinkedIn Accounts</span>
                </Link>

                <Link
                  href="/ai"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 font-medium transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-purple-600" />
                  <span>AI Content Studio</span>
                </Link>
              </div>

              {/* Sign Out Action Button */}
              <div className="p-2 border-t border-slate-100 bg-slate-50/40">
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                >
                  {signingOut ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-red-500" />
                      <span>Signing Out...</span>
                    </>
                  ) : (
                    <>
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pro Upgrade Modal */}
      <UpgradeToProModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        triggerReason="general"
        onSuccess={() => {
          fetchBilling();
          window.dispatchEvent(new Event("billing:refresh"));
        }}
      />
    </header>
  );
}
