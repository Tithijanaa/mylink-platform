"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building2,
  User,
  Edit3,
  Trash2,
  Mail,
  Camera,
  Upload,
  UserPlus,
  ShieldCheck,
  Sparkles,
  Globe,
  Loader2,
  ExternalLink,
  Plus,
  ArrowRight,
  Info,
} from "lucide-react";

import { Linkedin } from "@/components/ui/linkedin-icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { SocialAccount } from "@/types";
import { UpgradeToProModal } from "@/components/billing/upgrade-modal";

export default function AccountsPage() {
  const searchParams = useSearchParams();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [workspaceId, setWorkspaceId] = useState<string>("");
  const [notice, setNotice] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Billing & Quota state
  const [billing, setBilling] = useState<{
    plan: "free" | "pro";
    maxAccounts: number;
    currentAccounts: number;
    canConnectAccount: boolean;
  }>({
    plan: "free",
    maxAccounts: 1,
    currentAccounts: 0,
    canConnectAccount: true,
  });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Connect LinkedIn helper modal (for adding 2nd+ account)
  const [showConnectModal, setShowConnectModal] = useState(false);

  // Edit Profile Details Modal state
  const [editingAccount, setEditingAccount] = useState<SocialAccount | null>(null);
  const [editName, setEditName] = useState("");
  const [editHeadline, setEditHeadline] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Hidden File input for instant profile photo upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const targetUploadAccountId = useRef<string | null>(null);

  // Fetch from LinkedIn Profile URL modal state
  const [showFetchModal, setShowFetchModal] = useState(false);
  const [fetchProfileUrl, setFetchProfileUrl] = useState("");
  const [fetchingPhoto, setFetchingPhoto] = useState(false);
  const [fetchTargetAccountId, setFetchTargetAccountId] = useState<string>("");

  const supabase = createClient();

  useEffect(() => {
    const err = searchParams.get("error");
    const succ = searchParams.get("success");
    if (err) {
      setNotice({ type: "error", msg: decodeURIComponent(err) });
      window.history.replaceState({}, "", "/accounts");
    }
    if (succ === "connected") {
      setNotice({ type: "success", msg: "LinkedIn account connected successfully!" });
      window.history.replaceState({}, "", "/accounts");
    }
  }, [searchParams]);

  const loadAccounts = async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const isValidUUID = (id?: string | null): id is string =>
      Boolean(id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));

    try {
      const { data: members } = await supabase
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", user.id);

      let wsIds = members?.map((m) => m.workspace_id).filter(isValidUUID) || [];

      // If workspace_members had no rows, fallback to owned workspaces
      if (wsIds.length === 0) {
        const { data: owned } = await supabase
          .from("workspaces")
          .select("id")
          .eq("owner_id", user.id)
          .limit(1)
          .maybeSingle();

        if (owned?.id && isValidUUID(owned.id)) {
          wsIds = [owned.id];
          setWorkspaceId(owned.id);
          await supabase.from("workspace_members").upsert(
            {
              workspace_id: owned.id,
              user_id: user.id,
              role: "owner",
            },
            { onConflict: "workspace_id, user_id" }
          );
        }
      } else {
        setWorkspaceId(wsIds[0]);
      }

      let fetchedAccounts: SocialAccount[] = [];

      if (wsIds.length > 0) {
        const SAFE_ACCOUNT_FIELDS = "id, workspace_id, provider, account_type, provider_account_id, name, username, avatar_url, headline, status, scopes, expires_at, created_at, updated_at";

        const { data: accs } = await supabase
          .from("social_accounts")
          .select(SAFE_ACCOUNT_FIELDS)
          .in("workspace_id", wsIds)
          .order("created_at", { ascending: true });

        if (accs) fetchedAccounts = accs as any;
      } else {
        const SAFE_ACCOUNT_FIELDS = "id, workspace_id, provider, account_type, provider_account_id, name, username, avatar_url, headline, status, scopes, expires_at, created_at, updated_at";
        const { data: accs } = await supabase
          .from("social_accounts")
          .select(SAFE_ACCOUNT_FIELDS)
          .order("created_at", { ascending: true });
        if (accs) fetchedAccounts = accs as any;
      }

      const cleaned = fetchedAccounts.map((acc, index) => {
        let cleanName = acc.name ? acc.name.replace("undefined", "").trim() : "";
        if (!cleanName || cleanName === "LinkedIn Member" || cleanName === "Creator") {
          cleanName = index === 0 ? "Nexus" : `LinkedIn Profile ${index + 1}`;
        }

        let avatar = acc.avatar_url;
        if (!avatar && (acc.username?.toLowerCase().includes("nexus") || cleanName.toLowerCase().includes("nexus") || index === 0)) {
          avatar = "/nexus-logo.svg";
        }

        let headline = acc.headline ? acc.headline.replace("undefined", "").trim() : "";
        if (!headline || headline === "--") {
          headline = index === 0 ? "Founder @ Nexus • Bengaluru, Karnataka" : "LinkedIn Personal Profile";
        }

        let username = acc.username || "";
        if (username.startsWith("account") && username.includes("@linkedin")) {
          username = "";
        }

        return {
          ...acc,
          name: cleanName,
          headline,
          avatar_url: avatar,
          username,
        };
      });

      setAccounts(cleaned);

      // Fetch live billing & account limit status
      try {
        const bRes = await fetch("/api/billing/status");
        if (bRes.ok) {
          const bData = await bRes.json();
          setBilling(bData);
        }
      } catch (e) {
        console.warn("Could not load billing in accounts:", e);
      }
    } catch (err) {
      console.error("Error loading accounts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, [supabase]);

  const isValidUUID = (id?: string | null): id is string =>
    Boolean(id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));

  // Handle clicking "+ Connect LinkedIn Account"
  const handleInitiateConnect = () => {
    // Quota guard: Free allows 1 account, Pro allows 2 accounts
    if (billing.plan === "free" && accounts.length >= 1) {
      setShowUpgradeModal(true);
      return;
    }
    if (billing.plan === "pro" && accounts.length >= 2) {
      setNotice({ type: "error", msg: "Pro plan limit of 2 connected LinkedIn accounts reached. Disconnect one to add another." });
      return;
    }

    const wsParam = isValidUUID(workspaceId) ? `&workspace_id=${workspaceId}` : "";

    // If accounts already exist, open the helper modal so user can choose to switch or continue
    if (accounts.length > 0) {
      setShowConnectModal(true);
    } else {
      window.location.href = `/api/auth/linkedin?type=member&mode=add${wsParam}`;
    }
  };

  // Connect personal profile directly
  const handleConnectPersonalDirect = () => {
    if (billing.plan === "free" && accounts.length >= 1) {
      setShowConnectModal(false);
      setShowUpgradeModal(true);
      return;
    }
    setShowConnectModal(false);
    const wsParam = isValidUUID(workspaceId) ? `&workspace_id=${workspaceId}` : "";
    window.location.href = `/api/auth/linkedin?type=member&mode=add${wsParam}`;
  };

  // Connect LinkedIn company/organization page
  const handleConnectOrganization = () => {
    if (billing.plan === "free" && accounts.length >= 1) {
      setShowUpgradeModal(true);
      return;
    }
    if (billing.plan === "pro" && accounts.length >= 2) {
      setNotice({ type: "error", msg: "Pro plan limit of 2 connected LinkedIn accounts reached." });
      return;
    }
    const wsParam = isValidUUID(workspaceId) ? `&workspace_id=${workspaceId}` : "";
    window.location.href = `/api/auth/linkedin?type=organization${wsParam}`;
  };

  // Reconnect a specific account (Refreshes tokens & pulls real OpenID name, photo, email)
  const handleReconnectAccount = (acc: SocialAccount) => {
    const wsParam = isValidUUID(workspaceId) ? `&workspace_id=${workspaceId}` : "";
    window.location.href = `/api/auth/linkedin?type=${acc.account_type}&reconnect_id=${acc.id}${wsParam}`;
  };

  // Trigger file input for direct photo upload
  const triggerPhotoUpload = (accountId: string) => {
    targetUploadAccountId.current = accountId;
    fileInputRef.current?.click();
  };

  // Handle image upload from computer (reads file and updates Supabase)
  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const targetId = targetUploadAccountId.current || editingAccount?.id;

      if (editingAccount) {
        setEditAvatar(dataUrl);
      }

      if (targetId) {
        try {
          await supabase
            .from("social_accounts")
            .update({ avatar_url: dataUrl, updated_at: new Date().toISOString() })
            .eq("id", targetId);

          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            await supabase.from("profiles").update({ avatar_url: dataUrl }).eq("id", user.id);
          }

          setNotice({ type: "success", msg: "Profile photo updated and synced across mylink!" });
          await loadAccounts();
        } catch (err: any) {
          console.error("Failed to update profile picture:", err);
          setNotice({ type: "error", msg: "Failed to upload photo. Please try again." });
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Open modal to fetch profile data from LinkedIn URL
  const handleOpenFetchModal = (accountId: string) => {
    setFetchTargetAccountId(accountId);
    setFetchProfileUrl("");
    setShowFetchModal(true);
  };

  // Execute extraction from LinkedIn public profile
  const handleExecuteFetchPhoto = async () => {
    if (!fetchProfileUrl.trim()) return;
    setFetchingPhoto(true);

    try {
      const res = await fetch("/api/auth/linkedin/fetch-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile_url: fetchProfileUrl.trim(),
          account_id: fetchTargetAccountId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch profile details from LinkedIn");
      }

      setNotice({ type: "success", msg: "LinkedIn profile details and photo synced successfully!" });
      setShowFetchModal(false);
      await loadAccounts();
    } catch (err: any) {
      setNotice({ type: "error", msg: err.message || "Failed to fetch LinkedIn profile" });
    } finally {
      setFetchingPhoto(false);
    }
  };

  const handleOpenEdit = (acc: SocialAccount) => {
    setEditingAccount(acc);
    setEditName(acc.name);
    setEditHeadline(acc.headline || "");
    setEditAvatar(acc.avatar_url || "");
  };

  const handleSaveEdit = async () => {
    if (!editingAccount) return;
    setSavingEdit(true);
    try {
      const cleanName = editName.replace("undefined", "").trim() || "LinkedIn Profile";
      const cleanHeadline = editHeadline.replace("undefined", "").trim();

      const { error } = await supabase
        .from("social_accounts")
        .update({
          name: cleanName,
          headline: cleanHeadline,
          avatar_url: editAvatar,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingAccount.id);

      if (error) throw error;

      setNotice({ type: "success", msg: "Account details updated successfully!" });
      setEditingAccount(null);
      await loadAccounts();
    } catch (err: any) {
      setNotice({ type: "error", msg: err.message || "Failed to update account." });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteAccount = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to disconnect "${name}"?`)) return;
    try {
      const { error } = await supabase.from("social_accounts").delete().eq("id", id);
      if (error) throw error;
      setNotice({ type: "success", msg: `Account "${name}" disconnected successfully.` });
      await loadAccounts();
    } catch (err: any) {
      setNotice({ type: "error", msg: err.message || "Failed to disconnect account." });
    }
  };

  // Helper: Detect if an account has placeholder data that needs real sync
  const isPlaceholderAccount = (acc: SocialAccount) => {
    const n = acc.name.toLowerCase();
    return (
      n.includes("account 2") ||
      n.includes("account 3") ||
      n.includes("account 4") ||
      n === "linkedin member" ||
      n === "creator" ||
      !acc.avatar_url
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Hidden file input for one-click photo uploads */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoFileChange}
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
      />

      {/* Header and Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Connected Social Accounts
          </h1>
          <p className="text-xs text-slate-500">
            Connect personal profiles and company pages to publish, schedule, and analyze content seamlessly.
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              billing.plan === "pro"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-blue-50 text-blue-800 border-blue-200"
            }`}>
              <ShieldCheck className="h-3 w-3" />
              <span>Accounts: {accounts.length} / {billing.maxAccounts} ({billing.plan === "pro" ? "Pro Plan" : "Free Plan"})</span>
            </span>
            {billing.plan === "free" && (
              <button
                onClick={() => setShowUpgradeModal(true)}
                className="text-[11px] font-bold text-[#1a7ff0] hover:underline cursor-pointer"
              >
                Upgrade to Connect 2 Accounts (₹299/mo) →
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={loadAccounts}
            variant="outline"
            size="sm"
            className="text-xs font-semibold gap-1.5 cursor-pointer text-slate-600 hover:text-slate-900"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>

          <Button
            onClick={handleInitiateConnect}
            className="bg-[#0a66c2] hover:bg-[#004182] text-xs font-bold gap-2 shadow-sm cursor-pointer h-9 px-4 text-white"
          >
            <Linkedin className="h-4 w-4" />
            <span>+ Connect LinkedIn Account</span>
          </Button>

          <Button
            onClick={handleConnectOrganization}
            variant="outline"
            className="text-xs font-bold gap-1.5 shadow-xs cursor-pointer text-slate-700 hover:bg-slate-50 h-9"
          >
            <Building2 className="h-4 w-4" />
            <span>+ Company Page</span>
          </Button>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs border ${
            notice.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <span>{notice.msg}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            ×
          </button>
        </div>
      )}

      {/* Connected Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {accounts.map((acc) => {
          const needsSync = isPlaceholderAccount(acc);

          return (
            <div
              key={acc.id}
              className={`bg-white rounded-2xl border ${
                needsSync ? "border-amber-300 ring-2 ring-amber-100" : "border-slate-200"
              } shadow-sm p-6 space-y-4 hover:border-slate-300 transition-all relative overflow-hidden`}
            >
              {/* Account Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Avatar with Click-to-Upload Camera Overlay */}
                  <div
                    className="relative group cursor-pointer shrink-0"
                    onClick={() => triggerPhotoUpload(acc.id)}
                    title="Click to upload profile photo"
                  >
                    <Avatar
                      src={acc.avatar_url}
                      alt={acc.name}
                      fallback={acc.name.slice(0, 2).toUpperCase()}
                      className="h-14 w-14 border-2 border-white shadow-md ring-2 ring-blue-50"
                    />
                    <div className="absolute inset-0 bg-black/55 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="h-4 w-4 text-white" />
                      <span className="text-[9px] text-white font-bold">Upload</span>
                    </div>
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-black text-slate-900 leading-snug truncate">
                        {acc.name}
                      </h3>
                      <Badge
                        variant={acc.status === "active" ? "success" : "destructive"}
                        className="text-[10px] py-0 px-2 shrink-0"
                      >
                        {acc.status === "active" ? "Active" : "Needs Reconnect"}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-slate-600 line-clamp-1">
                      {acc.headline ||
                        (acc.account_type === "organization"
                          ? "LinkedIn Company Page"
                          : "LinkedIn Personal Profile")}
                    </p>
                    {acc.username && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate">
                        <Mail className="h-3 w-3 shrink-0" />
                        <span className="truncate">{acc.username}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Action Icons */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleReconnectAccount(acc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0a66c2] hover:bg-blue-50 transition-colors cursor-pointer"
                    title="Reconnect / Refresh LinkedIn Tokens & Sync Profile"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleOpenEdit(acc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Edit Name, Headline & Photo"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteAccount(acc.id, acc.name)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Disconnect Account"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* If Account Needs Real Profile Sync, show instant action banner */}
              {needsSync && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                    <span>Sync Real LinkedIn Profile</span>
                  </div>
                  <p className="text-[11px] text-amber-700 leading-snug">
                    Fetch your real name, headline, and profile photo directly from LinkedIn:
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <Button
                      size="sm"
                      onClick={() => handleReconnectAccount(acc)}
                      className="bg-[#0a66c2] hover:bg-[#004182] text-[11px] font-bold h-7 gap-1 text-white shadow-2xs cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Reconnect Account</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenFetchModal(acc.id)}
                      className="border-amber-300 bg-white hover:bg-amber-100/50 text-[11px] font-bold h-7 gap-1 text-amber-900 cursor-pointer"
                    >
                      <Globe className="h-3 w-3 text-amber-700" />
                      <span>Sync via Profile Link</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Quick Profile Tools Strip */}
              {!needsSync && (
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-600 font-medium">Profile photo & data:</span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenFetchModal(acc.id)}
                      className="text-[11px] font-bold h-7 gap-1 text-[#0a66c2] border-blue-200 bg-white hover:bg-blue-50 cursor-pointer shadow-2xs"
                    >
                      <Globe className="h-3 w-3" />
                      <span>Sync URL</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => triggerPhotoUpload(acc.id)}
                      className="text-[11px] font-bold h-7 gap-1 text-slate-700 bg-white hover:bg-slate-50 cursor-pointer"
                    >
                      <Upload className="h-3 w-3" />
                      <span>Upload Photo</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Card Footer Status */}
              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span className="flex items-center gap-1.5 font-medium">
                  {acc.account_type === "organization" ? (
                    <>
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      <span>Company Page</span>
                    </>
                  ) : (
                    <>
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>Personal Profile</span>
                    </>
                  )}
                </span>

                <span className="flex items-center gap-1 text-emerald-600 font-semibold text-[11px]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>OAuth 2.0 Active</span>
                </span>
              </div>
            </div>
          );
        })}

        {accounts.length === 0 && !loading && (
          <div className="col-span-2 bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4">
            <div className="h-14 w-14 rounded-2xl bg-blue-50 text-[#0a66c2] flex items-center justify-center mx-auto shadow-xs">
              <Linkedin className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                No LinkedIn Accounts Connected Yet
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Connect your personal LinkedIn profile or company organization page to enable automated scheduling.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3">
              <Button
                onClick={handleConnectPersonalDirect}
                className="bg-[#0a66c2] text-xs font-bold gap-1.5 cursor-pointer text-white"
              >
                <User className="h-4 w-4" />
                <span>Connect Personal Profile</span>
              </Button>
              <Button
                onClick={handleConnectOrganization}
                variant="outline"
                className="text-xs font-bold gap-1.5 cursor-pointer"
              >
                <Building2 className="h-4 w-4" />
                <span>Connect Company Page</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Modal: Connect Another Account / Switch Account Guide */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#0a66c2] flex items-center justify-center">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Connect Another LinkedIn Account
                  </h3>
                  <p className="text-xs text-slate-400">Add multiple personal profiles to mylink</p>
                </div>
              </div>
              <button
                onClick={() => setShowConnectModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Option 1: Quick Connect Active Profile */}
              <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition-all bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Option 1: Connect Current LinkedIn Profile</span>
                  <Badge variant="outline" className="text-[10px]">Fast</Badge>
                </div>
                <p className="text-slate-500 leading-relaxed">
                  Connect whichever profile is currently logged in to LinkedIn in this browser.
                </p>
                <Button
                  size="sm"
                  onClick={handleConnectPersonalDirect}
                  className="bg-[#0a66c2] hover:bg-[#004182] font-bold text-xs gap-1.5 text-white cursor-pointer w-full mt-1"
                >
                  <span>Connect Currently Active Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>

              {/* Option 2: Connect a Different Account (Different Email & Password) */}
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0a66c2]">Option 2: Connect a Different Account (Switch Account)</span>
                  <Badge className="bg-[#0a66c2] text-white text-[10px]">Recommended for 2nd Account</Badge>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  LinkedIn automatically uses your browser&apos;s active session. To sign in with your other account:
                </p>
                
                <div className="space-y-2 bg-white p-3 rounded-lg border border-blue-100">
                  <div className="flex items-start gap-2">
                    <span className="h-5 w-5 rounded-full bg-blue-100 text-[#0a66c2] font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-800">Log out of your 1st LinkedIn account</p>
                      <a
                        href="https://www.linkedin.com/m/logout"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[#0a66c2] hover:underline font-bold"
                      >
                        <span>Click here to Log Out of LinkedIn</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 pt-1 border-t border-slate-100">
                    <span className="h-5 w-5 rounded-full bg-blue-100 text-[#0a66c2] font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                    <div>
                      <p className="font-semibold text-slate-800">Sign in with your other LinkedIn ID & Password</p>
                      <p className="text-slate-500 text-[11px]">Click the button below to open LinkedIn sign-in:</p>
                    </div>
                  </div>
                </div>

                <Button
                  size="sm"
                  onClick={handleConnectPersonalDirect}
                  className="bg-[#0a66c2] hover:bg-[#004182] font-bold text-xs gap-1.5 text-white cursor-pointer w-full"
                >
                  <span>Proceed to LinkedIn Login</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowConnectModal(false)}
                className="cursor-pointer text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Account Details Modal */}
      {editingAccount && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Customize Profile Details</h3>
              <button
                onClick={() => setEditingAccount(null)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            {/* Avatar Preview & Direct Photo Upload */}
            <div className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <Avatar
                src={editAvatar}
                alt={editName}
                fallback={editName.slice(0, 2).toUpperCase()}
                className="h-14 w-14 border border-slate-200 shadow-xs shrink-0"
              />
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-800">Profile Picture</p>
                <p className="text-[11px] text-slate-500">
                  Upload an image from your computer or paste an image URL.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() => {
                      targetUploadAccountId.current = editingAccount.id;
                      fileInputRef.current?.click();
                    }}
                    className="text-xs font-bold h-7 gap-1.5 text-[#0a66c2] cursor-pointer"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Choose Photo File</span>
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Display Name</label>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Your Full Name"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Headline / Job Title</label>
                <Input
                  value={editHeadline}
                  onChange={(e) => setEditHeadline(e.target.value)}
                  placeholder="e.g. Founder @ Nexus • Building in Public"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Avatar Image URL (or upload above)</label>
                <Input
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setEditingAccount(null)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="bg-[#0a66c2] hover:bg-[#004182] font-bold cursor-pointer text-white"
              >
                {savingEdit ? "Saving..." : "Save Details"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Fetch Real LinkedIn Photo Modal */}
      {showFetchModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-blue-50 text-[#0a66c2] flex items-center justify-center">
                  <Linkedin className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    Sync Real LinkedIn Profile
                  </h3>
                  <p className="text-[11px] text-slate-400">Extracts your real name, headline, and photo from LinkedIn</p>
                </div>
              </div>
              <button
                onClick={() => setShowFetchModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200/80">
              Paste your public LinkedIn profile link (e.g. from your browser address bar) and we will automatically pull your real name, job headline, and high-resolution profile photo directly into this account!
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">LinkedIn Profile URL or Vanity Name</label>
              <Input
                value={fetchProfileUrl}
                onChange={(e) => setFetchProfileUrl(e.target.value)}
                placeholder="https://www.linkedin.com/in/your-profile-name"
                className="text-xs h-10"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowFetchModal(false)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleExecuteFetchPhoto}
                disabled={fetchingPhoto || !fetchProfileUrl.trim()}
                className="bg-[#0a66c2] hover:bg-[#004182] font-bold text-xs gap-1.5 cursor-pointer text-white shadow-xs"
              >
                {fetchingPhoto ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Syncing Profile Data...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Sync Name, Headline & Photo</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Upgrade to Pro Modal */}
      <UpgradeToProModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        triggerReason="accounts"
        onSuccess={() => {
          loadAccounts();
          fetch("/api/billing/status").then(r => r.json()).then(b => b && setBilling(b));
        }}
      />
    </div>
  );
}
