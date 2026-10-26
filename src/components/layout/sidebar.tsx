"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PenTool,
  Calendar as CalendarIcon,
  FileText,
  BarChart3,
  Sparkles,
  Users2,
  Settings,
  LogOut,
  ChevronRight,
  Target,
  Loader2,
} from "lucide-react";
import { Linkedin } from "@/components/ui/linkedin-icon";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const navigationItems: Array<{
  name: string;
  href: string;
  icon: any;
  highlight?: boolean;
  badge?: string;
}> = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Compose", href: "/compose", icon: PenTool, highlight: true },
  { name: "Calendar", href: "/calendar", icon: CalendarIcon },
  { name: "Posts & Queue", href: "/posts", icon: FileText },
  { name: "Campaigns", href: "/campaigns", icon: Target },
  { name: "Analytics", href: "/analytics", icon: BarChart3, badge: "Soon" },
  { name: "AI Studio", href: "/ai", icon: Sparkles },
  { name: "Social Accounts", href: "/accounts", icon: Users2 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar({
  userName = "Creator",
  userEmail,
  avatarUrl,
}: {
  userName?: string;
  userEmail?: string | null;
  avatarUrl?: string | null;
}) {
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);
  const supabase = createClient();

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Sidebar sign out notice:", err);
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <aside className="w-64 border-r border-slate-200 bg-white flex flex-col h-screen sticky top-0 select-none z-20">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-[#0a66c2] flex items-center justify-center text-white font-black text-lg shadow-sm">
            <Linkedin className="h-5 w-5" />
          </div>
          <div>
            <span className="font-black text-slate-900 text-lg tracking-tight">mylink</span>
            <span className="ml-1.5 text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-blue-50 text-[#0a66c2] tracking-wider">
              OS
            </span>
          </div>
        </Link>
      </div>

      {/* Primary Action Button */}
      <div className="p-4">
        <Link
          href="/compose"
          className="w-full flex items-center justify-center gap-2 bg-[#0a66c2] hover:bg-[#004182] text-white font-bold py-2.5 px-4 rounded-xl shadow-xs transition-all text-sm active:scale-[0.98]"
        >
          <PenTool className="h-4 w-4" />
          <span>Create Post</span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navigationItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all group",
                isActive
                  ? "bg-blue-50 text-[#0a66c2]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-4 w-4 transition-colors",
                    isActive
                      ? "text-[#0a66c2]"
                      : "text-slate-400 group-hover:text-slate-600"
                  )}
                />
                <span>{item.name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200 group-hover:bg-blue-50 group-hover:text-[#0a66c2] transition-colors">
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-[#0a66c2]" />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer Profile & Sign Out Card */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/70 space-y-2">
        {/* User Card */}
        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/70 shadow-xs">
          <Avatar
            src={avatarUrl}
            alt={userName}
            fallback={userName.slice(0, 2).toUpperCase()}
            className="h-8 w-8 ring-1 ring-blue-500/20"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-800 truncate leading-tight">
              {userName}
            </p>
            <p className="text-[10px] text-slate-400 truncate" title={userEmail || ""}>
              {userEmail || "Signed In"}
            </p>
          </div>
          <Link
            href="/settings"
            title="Settings"
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Sign Out Button */}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors border border-transparent hover:border-red-200/50"
        >
          {signingOut ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-red-500" />
              <span>Signing out...</span>
            </>
          ) : (
            <>
              <LogOut className="h-3.5 w-3.5 text-slate-400 group-hover:text-red-500" />
              <span>Sign Out</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
