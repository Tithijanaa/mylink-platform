"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

/**
 * Authentic ChatGPT / OpenAI Logomark
 */
function ChatGptIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.259 24a6.0557 6.0557 0 0 0 5.7718-4.2057 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7466-7.0731zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0405l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1683a.071.071 0 0 1 .038.052v5.5826a4.5045 4.5045 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3428 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1683a.0757.0757 0 0 1-.071 0l-4.8303-2.7866A4.504 4.504 0 0 1 2.3428 7.8956zm16.597 3.8558L13.1038 8.383l2.0153-1.1635a.0804.0804 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.4041-.6864zm2.0105-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1636a.0804.0804 0 0 1-.038-.0567V6.0748a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.4598a.7948.7948 0 0 0-.3927.6813l-.0048 6.7219zm1.1215-2.0153l2.5694-1.4812 2.5694 1.4812v2.9672l-2.5694 1.4813-2.5694-1.4813v-2.9672z" />
    </svg>
  );
}

export function FloatingAIButton() {
  const pathname = usePathname();

  // Hide when already on the AI studio page
  if (pathname === "/ai") return null;

  return (
    <aside
      aria-label="AI Post Writer Copilot"
      className="fixed bottom-6 right-6 z-40 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <div className="relative group">
        {/* Soft Ambient Glow Halo */}
        <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-emerald-500/30 via-teal-500/25 to-cyan-500/30 blur-md opacity-70 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        <Link
          href="/ai"
          className="relative flex items-center gap-3 pl-3 pr-4 py-2.5 rounded-full bg-slate-950/95 hover:bg-slate-900 text-white font-bold text-xs shadow-2xl border border-white/15 hover:border-emerald-500/60 backdrop-blur-xl hover:scale-[1.03] active:scale-[0.97] transition-all duration-200 cursor-pointer overflow-hidden"
          title="Open AI Post Writer Copilot"
        >
          {/* Subtle Hover Shimmer Highlight */}
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />

          {/* ChatGPT Icon Container with Smooth Micro-Rotation */}
          <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-500 flex items-center justify-center shrink-0 text-slate-950 shadow-md shadow-emerald-500/30 group-hover:rotate-90 transition-transform duration-500 ease-out">
            <ChatGptIcon className="w-4 h-4" />
          </div>

          {/* Typography: Micro Status + Compelling Action Title */}
          <div className="flex flex-col text-left leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider">
                AI Copilot
              </span>
            </div>
            <span className="text-xs font-black tracking-tight text-slate-100 group-hover:text-white transition-colors">
              Write Post with AI
            </span>
          </div>

          {/* Right Arrow Micro-Action */}
          <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center shrink-0 ml-0.5 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
            <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>
    </aside>
  );
}

