"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Linkedin } from "@/components/ui/linkedin-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50/40 p-6">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-8 space-y-7 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0a66c2] via-blue-500 to-indigo-600" />

        <div className="text-center space-y-3 pt-2">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-[#0a66c2] items-center justify-center text-white shadow-lg shadow-blue-500/25 mb-1">
            <Linkedin className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Passwordless Platform
          </h1>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            mylink uses secure, passwordless Google authentication. You never have to remember, reset, or manage passwords.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/60 text-xs text-slate-700 leading-relaxed text-center space-y-1">
          <p className="font-bold text-slate-900">No Password Needed</p>
          <p className="text-slate-600">
            Your account is securely authenticated through your Google account with OAuth 2.0.
          </p>
        </div>

        <Link href="/login" className="block w-full">
          <Button
            type="button"
            className="w-full h-12 py-3 bg-[#0a66c2] hover:bg-[#004182] text-white font-bold text-sm gap-2 rounded-xl shadow-sm"
          >
            <GoogleIcon className="h-4 w-4 fill-white" />
            <span>Continue with Google</span>
          </Button>
        </Link>

        <p className="text-center text-xs">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </p>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>OAuth 2.0 Secure Authentication</span>
        </div>
      </div>
    </div>
  );
}
