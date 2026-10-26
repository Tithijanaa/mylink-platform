"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  FileCheck2,
  Sparkles,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export default function ReviewerLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      // 1. Authenticate with Supabase Auth (bcrypt hashed verification)
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error("Unable to establish reviewer session.");
      }

      // 2. Authoritative server check for active status
      const checkRes = await fetch("/api/auth/reviewer-check");
      const checkData = await checkRes.json();

      if (checkData.isReviewer && checkData.isActive === false) {
        // Immediately invalidate session if reviewer has been deactivated
        await supabase.auth.signOut();
        throw new Error(
          "This reviewer account has been deactivated by the system administrator. Contact compliance@mylink.ai for an updated audit session."
        );
      }

      setSuccessMsg("Reviewer credentials verified. Initializing demo sandbox...");
      
      // 3. Redirect to dashboard
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 700);
    } catch (err: any) {
      const message =
        err?.message === "Invalid login credentials"
          ? "Invalid email or temporary password. Please check your submission credentials."
          : err?.message ||
            "Invalid reviewer credentials. Please check your email and temporary password.";
      setErrorMsg(message);
      setLoading(false);
    }

  };


  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-4 sm:p-6 text-slate-100">
      <div className="w-full max-w-lg bg-slate-900/90 backdrop-blur-xl rounded-3xl border border-slate-700/80 shadow-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Subtle top indicator bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400" />

        {/* Header Badge */}
        <div className="text-center space-y-3 pt-2">
          <div className="inline-flex h-13 w-13 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 items-center justify-center text-indigo-400 shadow-inner mb-1">
            <ShieldCheck className="h-7 w-7 text-indigo-400" />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-[11px] font-bold text-indigo-300 tracking-wider uppercase">
              <FileCheck2 className="h-3.5 w-3.5" />
              Razorpay Compliance Portal
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Reviewer Access Verification
            </h1>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              Dedicated sandbox access for Razorpay onboarding auditors. Inspect live product features, simulated analytics, and the ₹299/mo pricing plan.
            </p>
          </div>
        </div>

        {/* Audit Scope Pills */}
        <div className="grid grid-cols-3 gap-2 py-1">
          <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
            <Sparkles className="h-4 w-4 mx-auto text-purple-400 mb-1" />
            <span className="text-[10px] font-semibold text-slate-300 block">AI Studio</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
            <CreditCard className="h-4 w-4 mx-auto text-emerald-400 mb-1" />
            <span className="text-[10px] font-semibold text-slate-300 block">₹299 Pricing</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-center">
            <ShieldCheck className="h-4 w-4 mx-auto text-blue-400 mb-1" />
            <span className="text-[10px] font-semibold text-slate-300 block">Safe Sandbox</span>
          </div>
        </div>

        {/* Error or Success notification */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-medium text-red-300 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-300 flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
            <span className="leading-relaxed">{successMsg}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Reviewer Work Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full h-11 pl-10 pr-3 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">
              Temporary Access Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password provided in verification form"
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-2.5 pt-2">
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Enter Reviewer Sandbox</span>
                </>
              )}
            </Button>
          </div>

        </form>

        {/* Security / Compliance Guarantee Card */}
        <div className="pt-4 border-t border-slate-800/80 space-y-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-2 text-slate-300 font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Auditor Privacy & Data Boundary</span>
          </div>
          <p className="leading-relaxed text-[11px] text-slate-400">
            This account connects to a sandboxed environment seeded with demo data. Live customer records, real OAuth tokens, and production social publishing are completely isolated.
          </p>
        </div>

        {/* Normal user navigation */}
        <div className="text-center pt-1">
          <a
            href="/login"
            className="text-[11px] text-slate-500 hover:text-slate-400 underline underline-offset-4 transition-colors"
          >
            Looking for regular creator login? Continue with Google
          </a>
        </div>
      </div>
    </div>
  );
}
