"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";
import { Linkedin } from "@/components/ui/linkedin-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const supabase = createClient();

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    setErrorMsg("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to sign up with Google.";
      setErrorMsg(message);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50/40 p-6">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-8 space-y-7 relative overflow-hidden">
        {/* Accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-[#0a66c2] to-indigo-600" />

        {/* Brand Header */}
        <div className="text-center space-y-3 pt-2">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-[#0a66c2] items-center justify-center text-white shadow-lg shadow-blue-500/25 mb-1">
            <Linkedin className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/60 text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
              Free Creator Workspace
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Get Started with mylink
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Automate your LinkedIn growth. Sign up in 3 seconds with your Google account.
            </p>
          </div>
        </div>

        {/* Value props list */}
        <div className="space-y-2 py-1 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200/60">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Instant profile &amp; workspace setup</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>AI post generator tailored to your voice</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Automated multi-account scheduling &amp; queue</span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {/* 1-Click Action */}
        <div className="space-y-3">
          <Button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={googleLoading}
            className="w-full h-13 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200 hover:border-slate-300 font-bold text-sm gap-3 rounded-xl shadow-sm transition-all active:scale-[0.99] flex items-center justify-center"
          >
            {googleLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
                <span>Creating workspace...</span>
              </>
            ) : (
              <>
                <GoogleIcon className="h-5 w-5" />
                <span>Sign up with Google</span>
              </>
            )}
          </Button>

          <p className="text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link href="/login" className="text-[#0a66c2] font-bold hover:underline">
              Sign In
            </Link>
          </p>
        </div>

        {/* Trust badge */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>OAuth 2.0 Secure • No Credit Card Required</span>
        </div>
      </div>
    </div>
  );
}
