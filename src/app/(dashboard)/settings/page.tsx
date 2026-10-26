"use client";

import { useState, useEffect } from "react";
import { User, Save, CheckCircle2, AlertCircle, Loader2, ShieldCheck, CreditCard, Zap, Sparkles, Check, Lock } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { UpgradeToProModal } from "@/components/billing/upgrade-modal";

export default function SettingsPage() {
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [timezone, setTimezone] = useState("UTC");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Billing & Subscription state
  const [billing, setBilling] = useState<{
    plan: "free" | "pro";
    status: string;
    aiCreditsLimit: number;
    aiCreditsUsed: number;
    creditsRemaining: number;
    maxAccounts: number;
    currentAccounts: number;
    canUseCampaigns: boolean;
    currentPeriodEnd?: string | null;
    paymentProvider?: string | null;
    paymentMethod?: string | null;
  }>({
    plan: "free",
    status: "active",
    aiCreditsLimit: 10,
    aiCreditsUsed: 0,
    creditsRemaining: 10,
    maxAccounts: 1,
    currentAccounts: 0,
    canUseCampaigns: false,
    currentPeriodEnd: null,
  });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [cancellingSub, setCancellingSub] = useState(false);
  const supabase = createClient();


  useEffect(() => {
    let isMounted = true;
    async function loadProfile() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user && isMounted) {
          setEmail(user.email || "");
          const metaName =
            user.user_metadata?.full_name || user.user_metadata?.name || "";
          const metaTz = user.user_metadata?.timezone || "UTC";
          const metaAvatar =
            user.user_metadata?.avatar_url || user.user_metadata?.picture || null;

          // Check profiles table
          const { data: profile } = await supabase
            .from("profiles")
            .select("name, timezone, avatar_url")
            .eq("id", user.id)
            .maybeSingle();

          setUserName(profile?.name || metaName || user.email?.split("@")[0] || "Creator");
          setTimezone(profile?.timezone || metaTz);
          setAvatarUrl(profile?.avatar_url || metaAvatar);

          // Fetch billing & subscription entitlements
          try {
            const bRes = await fetch("/api/billing/status");
            if (bRes.ok) {
              const bData = await bRes.json();
              if (isMounted) setBilling(bData);
            }
          } catch (e) {
            console.warn("Could not load billing in settings:", e);
          }
        }
      } catch (err: unknown) {
        console.error("Failed to load settings profile:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [supabase]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSaved(false);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("You must be logged in to update settings.");
      }

      // 1. Update Supabase Auth metadata
      const { error: authErr } = await supabase.auth.updateUser({
        data: {
          full_name: userName.trim(),
          timezone,
        },
      });

      if (authErr) throw authErr;

      // 2. Persist to profiles table
      const { error: profileErr } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            email: user.email || "",
            name: userName.trim(),
            timezone,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );

      if (profileErr) {
        console.warn("Profiles table update notice:", profileErr.message);
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save settings.";
      setErrorMsg(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Account &amp; Profile Settings
        </h1>
        <p className="text-xs text-slate-500">
          Manage your personal creator profile, timezones, and connected services.
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Profile settings saved and synchronized successfully!</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Card className="rounded-2xl border-slate-200/80 shadow-xs overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <User className="h-4 w-4 text-[#0a66c2]" />
            <span>Creator Profile Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {loading ? (
            <div className="py-8 flex items-center justify-center text-slate-400 gap-2 text-xs">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading profile settings...</span>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Profile Avatar Card */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/60">
                <Avatar
                  src={avatarUrl}
                  alt={userName}
                  fallback={userName.slice(0, 2).toUpperCase()}
                  className="h-14 w-14 ring-2 ring-blue-500/20 shadow-xs"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{userName}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700 border border-emerald-200/60">
                      <ShieldCheck className="h-3 w-3" />
                      <span>Active</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <GoogleIcon className="h-3.5 w-3.5" />
                    <span>Authenticated via Google ({email})</span>
                  </div>
                </div>
              </div>

              {/* Profile Edit Form */}
              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Display Name</label>
                  <Input
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Sangamesh"
                    className="rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Account Email (Google)</label>
                  <Input
                    value={email}
                    disabled
                    className="bg-slate-100 text-slate-500 rounded-xl cursor-not-allowed"
                  />
                  <p className="text-[11px] text-slate-400">
                    Your email is managed securely via Google OAuth 2.0.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Timezone (for post scheduling)
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0a66c2]"
                  >
                    <option value="UTC">UTC (Coordinated Universal Time)</option>
                    <option value="America/New_York">Eastern Time (US &amp; Canada)</option>
                    <option value="America/Chicago">Central Time (US &amp; Canada)</option>
                    <option value="America/Denver">Mountain Time (US &amp; Canada)</option>
                    <option value="America/Los_Angeles">Pacific Time (US &amp; Canada)</option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="Europe/Paris">Central European Time (CET)</option>
                    <option value="Asia/Kolkata">India Standard Time (IST - UTC+5:30)</option>
                    <option value="Asia/Singapore">Singapore Time (SGT)</option>
                    <option value="Asia/Tokyo">Tokyo (JST)</option>
                    <option value="Australia/Sydney">Sydney (AEST)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={saving}
                    className="bg-[#0a66c2] hover:bg-[#004182] text-xs font-bold gap-1.5 rounded-xl px-5 h-10 shadow-xs"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    <span>{saving ? "Saving..." : "Save Changes"}</span>
                  </Button>
                </div>
              </form>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Subscription & Entitlements Card */}
      <Card className="rounded-2xl border-slate-200/80 shadow-xs overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#0a66c2]" />
              <span>Subscription &amp; Usage Quota</span>
            </CardTitle>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border ${
              billing.plan === "pro"
                ? "bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-emerald-300"
                : "bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-950 border-yellow-300"
            }`}>
              {billing.plan === "pro" ? <Sparkles className="h-3.5 w-3.5 text-emerald-600 fill-emerald-500/20" /> : <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-400" />}
              <span>
                {billing.plan === "pro"
                  ? `Pro Plan Active (₹299/mo)${billing.status === "canceled" ? " · Canceled" : ""}`
                  : "Free Plan (10 Credits)"}
              </span>
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Metric 1: AI Credits */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">AI Post Generations</span>
              <div className="text-xl font-black text-slate-900">
                {billing.plan === "pro" ? "Unlimited" : `${billing.aiCreditsUsed} / ${billing.aiCreditsLimit}`}
              </div>
              <p className="text-[11px] text-slate-500">
                {billing.plan === "pro" ? "No monthly post limits" : `${billing.creditsRemaining} generations remaining`}
              </p>
            </div>

            {/* Metric 2: Accounts Limit */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Connected Accounts</span>
              <div className="text-xl font-black text-slate-900">
                {billing.currentAccounts} / {billing.maxAccounts}
              </div>
              <p className="text-[11px] text-slate-500">
                {billing.plan === "pro" ? "Supports up to 2 accounts / 2 seats" : "Free allows 1 connected account"}
              </p>
            </div>

            {/* Metric 3: Campaign Planner */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">30-Day Campaign Engine</span>
              <div className="text-xl font-black text-slate-900 flex items-center gap-1.5">
                {billing.canUseCampaigns ? (
                  <span className="text-emerald-600 text-sm font-bold flex items-center gap-1">
                    <Check className="h-4 w-4" /> Unlocked
                  </span>
                ) : (
                  <span className="text-slate-400 text-sm font-bold flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5" /> Pro Only
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                {billing.canUseCampaigns ? "Multi-pillar strategic planner active" : "Upgrade required to generate & save"}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-100">
            <div>
              <p className="text-xs font-semibold text-slate-800">
                {billing.plan === "pro"
                  ? `Pro Plan (₹299/mo) — ${billing.status === "canceled" ? "Canceled (Active until period end)" : "Active & Auto-Renewing"}`
                  : "Upgrade to Pro (₹299/month) for 2 accounts, unlimited AI writing & campaigns."}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {billing.currentPeriodEnd
                  ? `Billing cycle ${billing.status === "canceled" ? "ends" : "renews"} on ${new Date(billing.currentPeriodEnd).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}`
                  : "Razorpay Checkout with Card Subscriptions & UPI Payments · Cancel anytime"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {billing.plan === "free" ? (
                <Button
                  onClick={() => setShowUpgradeModal(true)}
                  className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-500 hover:via-yellow-400 hover:to-amber-600 text-slate-950 font-black text-xs px-5 h-11 rounded-xl shadow-md shadow-yellow-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all shrink-0 cursor-pointer border border-yellow-300"
                >
                  <Sparkles className="h-3.5 w-3.5 fill-slate-950 text-slate-950 mr-1.5" />
                  <span>Upgrade to Pro (₹299/mo)</span>
                </Button>
              ) : (
                <>
                  {billing.status === "active" && (
                    <Button
                      variant="outline"
                      disabled={cancellingSub}
                      onClick={async () => {
                        if (!confirm("Are you sure you want to cancel your Pro auto-renewal? You will keep Pro benefits until your current billing period ends.")) return;
                        setCancellingSub(true);
                        try {
                          const res = await fetch("/api/billing/razorpay/cancel", { method: "POST" });
                          const data = await res.json();
                          if (res.ok) {
                            alert("Subscription auto-renewal canceled. You retain Pro access until period end.");
                            const bRes = await fetch("/api/billing/status");
                            if (bRes.ok) setBilling(await bRes.json());
                          } else {
                            alert(data.error || "Failed to cancel subscription");
                          }
                        } catch (e: any) {
                          alert(e.message || "Failed to cancel");
                        } finally {
                          setCancellingSub(false);
                        }
                      }}
                      className="text-xs font-semibold px-3.5 h-10 rounded-xl text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 cursor-pointer"
                    >
                      {cancellingSub ? "Cancelling..." : "Cancel Auto-Renewal"}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => setShowUpgradeModal(true)}
                    className="text-xs font-bold px-4 h-10 rounded-xl cursor-pointer"
                  >
                    <span>Change Plan</span>
                  </Button>
                </>
              )}

              <Button
                variant="ghost"
                onClick={async () => {
                  const nextShow = !showHistory;
                  setShowHistory(nextShow);
                  if (nextShow && paymentHistory.length === 0) {
                    try {
                      const res = await fetch("/api/billing/history");
                      if (res.ok) {
                        const data = await res.json();
                        setPaymentHistory(data.payments || []);
                      }
                    } catch (e) {
                      console.warn("Could not load history:", e);
                    }
                  }
                }}
                className="text-xs font-semibold px-3 h-10 text-slate-500 hover:text-slate-800 rounded-xl cursor-pointer"
              >
                {showHistory ? "Hide Receipts" : "Payment History"}
              </Button>
            </div>
          </div>

          {/* Collapsible Payment History Section */}
          {showHistory && (
            <div className="pt-4 border-t border-slate-100 animate-in fade-in duration-150">
              <h4 className="text-xs font-bold text-slate-900 mb-2.5">Past Payment Receipts</h4>
              {paymentHistory.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-100">
                  No payment transactions found in this workspace yet.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Payment ID</th>
                        <th className="py-2.5 px-3">Method</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {paymentHistory.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {new Date(p.created_at).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                            {p.payment_id}
                          </td>
                          <td className="py-2.5 px-3 uppercase text-[11px] font-semibold">
                            {p.method || p.payment_type || "Card"}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900">
                            ₹{(p.amount_paise / 100).toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === "captured"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : p.status === "failed"
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}>
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upgrade to Pro Modal */}
      <UpgradeToProModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        triggerReason="general"
        onSuccess={() => {
          fetch("/api/billing/status").then(r => r.json()).then(b => b && setBilling(b));
        }}
      />
    </div>
  );
}
