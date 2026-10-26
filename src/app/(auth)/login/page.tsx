"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, Sparkles, Calendar, BarChart3, AlertCircle } from "lucide-react";
import { Linkedin } from "@/components/ui/linkedin-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const supabase = createClient();

  const handleGoogleSignIn = async () => {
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
      const message = err instanceof Error ? err.message : "Failed to sign in with Google.";
      setErrorMsg(message);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50/40 p-6">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-8 space-y-7 relative overflow-hidden">
        {/* Subtle accent gradient bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0a66c2] via-blue-500 to-indigo-600" />

        {/* Brand Header */}
        <div className="text-center space-y-3 pt-2">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-[#0a66c2] items-center justify-center text-white shadow-lg shadow-blue-500/25 mb-1">
            <Linkedin className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200/60 text-[11px] font-bold text-[#0a66c2] uppercase tracking-wider">
              Creator Operating System
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">
              Welcome to mylink
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              The AI-first platform for LinkedIn creators, founders, and marketing teams.
            </p>
          </div>
        </div>

        {/* Feature Highlights Pills */}
        <div className="grid grid-cols-3 gap-2 py-1">
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/60 text-center">
            <Sparkles className="h-4 w-4 mx-auto text-purple-600 mb-1" />
            <span className="text-[10px] font-bold text-slate-700 block">AI Studio</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/60 text-center">
            <Calendar className="h-4 w-4 mx-auto text-blue-600 mb-1" />
            <span className="text-[10px] font-bold text-slate-700 block">Scheduler</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/60 text-center">
            <BarChart3 className="h-4 w-4 mx-auto text-emerald-600 mb-1" />
            <span className="text-[10px] font-bold text-slate-700 block">Analytics</span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <span className="leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {/* Google 1-Click Action */}
        <div className="space-y-3">
          <Button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full h-13 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200 hover:border-slate-300 font-bold text-sm gap-3 rounded-xl shadow-sm transition-all active:scale-[0.99] flex items-center justify-center"
          >
            {googleLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
                <span>Connecting to Google...</span>
              </>
            ) : (
              <>
                <GoogleIcon className="h-5 w-5" />
                <span>Continue with Google</span>
              </>
            )}
          </Button>

          <p className="text-center text-[11px] text-slate-500 font-medium leading-relaxed px-2">
            <strong>First time?</strong> We&apos;ll automatically set up your workspace and creator profile.
            <br />
            <strong>Returning?</strong> You&apos;ll be signed straight into your dashboard.
          </p>
        </div>

        {/* Trust & Security Badge */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>OAuth 2.0 Secure Authentication • No Password Required</span>
        </div>
      </div>
    </div>
  );
}
