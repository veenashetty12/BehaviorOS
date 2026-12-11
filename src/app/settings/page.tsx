"use client";

import { useUser, useClerk } from "@clerk/nextjs";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { useTheme } from "@/context/ThemeContext";
import PaymentModal from "@/components/payment/PaymentModal";
import { subscribeToPush, unsubscribeFromPush, isPushSubscribed } from "@/lib/push-client";
import { PRO_BILLING_ENABLED } from "@/lib/plan";

interface Settings {
  timezone: string;
  plan: string;
  emailReports: boolean;
  dailyReminder: boolean;
}

function Toggle({ on, onToggle, saving }: { on: boolean; onToggle: () => void; saving: boolean }) {
  return (
    <button
      onClick={onToggle}
      disabled={saving}
      className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 relative ${
        on ? "bg-indigo-600 dark:bg-indigo-500" : "bg-slate-300 dark:bg-white/[0.12]"
      } ${saving ? "opacity-50" : "cursor-pointer"}`}
      aria-label="Toggle setting"
    >
      <div
        className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${
          on ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { theme, setTheme } = useTheme();

  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Export & Delete state
  const [exporting, setExporting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [trialInfo, setTrialInfo] = useState<{ effectivePlan: string; trialUsed: boolean; daysRemaining: number } | null>(null);
  const [startingTrial, setStartingTrial] = useState(false);
  const [referralInfo, setReferralInfo] = useState<{ referralCode: string; referralCount: number } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    isPushSubscribed().then(setPushEnabled).catch(() => {});
    if (!PRO_BILLING_ENABLED) return;
    fetch("/api/account/trial")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.data && setTrialInfo(j.data))
      .catch(() => {});
    fetch("/api/account/referral")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j?.data && setReferralInfo(j.data))
      .catch(() => {});
  }, []);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      const json = await res.json();
      if (json.success && json.data) {
        setSettings(json.data);
      } else {
        setSettings({ timezone: "Asia/Kolkata", plan: "pro", emailReports: true, dailyReminder: false });
      }
    } catch {
      setSettings({ timezone: "Asia/Kolkata", plan: "pro", emailReports: true, dailyReminder: false });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateSetting = async (key: string, value: string | boolean) => {
    if (!settings) return;
    const prev = { ...settings };
    setSettings({ ...settings, [key]: value });
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      });
      if (!res.ok) throw new Error();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setSettings(prev);
    } finally {
      setSaving(false);
    }
  };

  const handleStartEditProfile = () => {
    setFirstName(user?.firstName || "");
    setLastName(user?.lastName || "");
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSavingProfile(true);
    try {
      await user.update({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      setProfileSuccess(true);
      setIsEditingProfile(false);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: unknown) {
      const error = err as { errors?: Array<{ message: string }> };
      setErrorMsg(error?.errors?.[0]?.message || "Failed to update profile name");
      setTimeout(() => setErrorMsg(""), 4000);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/account/export", { method: "POST" });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `behavioros-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      setErrorMsg("Failed to export data. Please try again.");
      setTimeout(() => setErrorMsg(""), 3000);
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete account");
      // Sign out and redirect to home
      signOut({ redirectUrl: "/" });
    } catch {
      setErrorMsg("Failed to delete account. Please try again.");
      setTimeout(() => setErrorMsg(""), 3000);
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 max-w-xl">
        <div className="h-8 w-40 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-xl" />
        <div className="h-32 w-full animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
        <div className="h-44 w-full animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
        <div className="h-36 w-full animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p className="text-sm text-slate-500 dark:text-white/40 mt-0.5">Manage your account and preferences</p>
        </div>
        {saved && (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 px-3 py-1 rounded-full font-medium"
          >
            ✓ Preferences saved
          </motion.span>
        )}
        {profileSuccess && (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 px-3 py-1 rounded-full font-medium"
          >
            ✓ Profile updated
          </motion.span>
        )}
      </motion.div>

      {errorMsg && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-xs text-red-500 dark:text-red-400 flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg("")} className="ml-2 hover:opacity-80">✕</button>
        </div>
      )}

      {/* ── User Profile Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">Profile Information</h3>
          {!isEditingProfile && (
            <button
              onClick={handleStartEditProfile}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>✏️</span> Edit Profile
            </button>
          )}
        </div>

        {!isEditingProfile ? (
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-600/20 flex-shrink-0">
              {user?.firstName?.charAt(0) || user?.emailAddresses[0]?.emailAddress?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-bold text-slate-900 dark:text-white truncate">
                {user?.fullName || `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "BehaviorOS Member"}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#94a3b8] truncate mt-0.5">
                {user?.primaryEmailAddress?.emailAddress}
              </p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/25 text-indigo-700 dark:text-indigo-300">
              {settings?.plan || "free"}
            </span>
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-white/50 block mb-1.5">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:outline-none"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-white/50 block mb-1.5">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setIsEditingProfile(false)}
                disabled={savingProfile}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-[#1a1d33] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={savingProfile}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50"
              >
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* ── Membership & Billing Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.07 }}
        className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">
            Membership & Billing
          </h3>
          <span className="text-[11px] text-slate-400 dark:text-white/40 flex items-center gap-1">
            <span>🇮🇳</span>
            <span>Razorpay Secure (UPI / Cards)</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-base font-bold text-slate-900 dark:text-white">
                {!PRO_BILLING_ENABLED
                  ? "BehaviorOS Beta ✨"
                  : settings?.plan === "pro"
                  ? "BehaviorOS Pro ⭐"
                  : "Free Plan"}
              </span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                  !PRO_BILLING_ENABLED || settings?.plan === "pro"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30"
                    : "bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/60"
                }`}
              >
                {!PRO_BILLING_ENABLED ? "All Unlocked" : settings?.plan === "pro" ? "Active" : "Standard"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-white/50 max-w-md">
              {!PRO_BILLING_ENABLED
                ? "All features unlocked during Free Beta: up to 50 habits, Pearson Correlation Engine, Daily Risk Predictions, Heatmap, and Habit Templates."
                : settings?.plan === "pro"
                ? "Full access unlocked: Unlimited habits, Pearson Correlation Engine, Daily Risk Predictions, and Failure Root Cause analysis."
                : "Up to 5 habits and basic check-ins. Upgrade to unlock the Pearson Correlation Engine, Failure Analysis, and unlimited habits."}
            </p>
          </div>

          <div className="flex-shrink-0">
            {!PRO_BILLING_ENABLED ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-3.5 py-2 rounded-xl">
                <span>✓</span>
                <span>Free Beta Active</span>
              </div>
            ) : settings?.plan === "pro" ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-3.5 py-2 rounded-xl">
                <span>✓</span>
                <span>Pro Member Active</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowPaymentModal(true)}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white shadow-md shadow-indigo-600/25 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Upgrade to Pro (₹299)</span>
                <span>⚡</span>
              </button>
            )}
          </div>
        </div>

        {/* ── 7-Day Free Trial & Referral Program ── */}
        {PRO_BILLING_ENABLED && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            {trialInfo?.effectivePlan === "trial" ? (
              <p className="text-xs font-semibold text-indigo-500">
                ✨ Pro Trial Active — {trialInfo.daysRemaining} day{trialInfo.daysRemaining === 1 ? "" : "s"} remaining
              </p>
            ) : (
              <p className="text-xs text-slate-500 dark:text-[#94a3b8]">
                {settings?.plan === "pro" || trialInfo?.trialUsed
                  ? "Invite friends with your referral link — earn 1 month Pro free per signup."
                  : "Try unlimited habits, AI weekly coaching, and correlations free for 7 days."}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {trialInfo && !trialInfo.trialUsed && trialInfo.effectivePlan === "free" && (
              <button
                onClick={async () => {
                  setStartingTrial(true);
                  try {
                    const res = await fetch("/api/account/trial", { method: "POST" });
                    const json = await res.json();
                    if (json?.data) {
                      setTrialInfo({
                        effectivePlan: "trial",
                        trialUsed: true,
                        daysRemaining: json.data.daysRemaining,
                      });
                    }
                  } finally {
                    setStartingTrial(false);
                  }
                }}
                disabled={startingTrial}
                className="px-3.5 py-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-bold transition-all disabled:opacity-50"
              >
                {startingTrial ? "Activating..." : "Start 7-Day Free Trial"}
              </button>
            )}
            {referralInfo?.referralCode && (
              <button
                onClick={async () => {
                  const link = `${window.location.origin}/sign-up?ref=${referralInfo.referralCode}`;
                  await navigator.clipboard.writeText(link).catch(() => {});
                  setCopiedRef(true);
                  setTimeout(() => setCopiedRef(false), 2000);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-700 dark:text-white/80 text-xs font-semibold transition-all"
              >
                {copiedRef
                  ? "✓ Referral Link Copied!"
                  : `🎁 Invite (${referralInfo.referralCode}) · ${referralInfo.referralCount} joined`}
              </button>
            )}
          </div>
        </div>
        )}
      </motion.div>

      {/* ── Appearance Theme Selector ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
      >
        <h3 className="text-xs font-semibold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest mb-2">Appearance</h3>
        <p className="text-xs text-slate-500 dark:text-[#94a3b8] mb-4">Choose your preferred visual theme</p>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
              theme === "dark"
                ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/15 ring-2 ring-indigo-500/25"
                : "border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-[#1a1d33] hover:bg-slate-100 dark:hover:bg-[#232742]"
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center text-amber-300 text-lg flex-shrink-0 shadow-inner">
              🌙
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-[11px] text-slate-500 dark:text-[#94a3b8]">Deep obsidian & indigo glow</p>
            </div>
            {theme === "dark" && <span className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">✓</span>}
          </button>

          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
              theme === "light"
                ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/15 ring-2 ring-indigo-500/25"
                : "border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-[#1a1d33] hover:bg-slate-100 dark:hover:bg-[#232742]"
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-300 flex items-center justify-center text-indigo-600 text-lg flex-shrink-0 shadow-sm">
              ☀️
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white">Light Mode</p>
              <p className="text-[11px] text-slate-500 dark:text-[#94a3b8]">Clean, crisp slate & daylight</p>
            </div>
            {theme === "light" && <span className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">✓</span>}
          </button>
        </div>
      </motion.div>

      {/* ── Preferences ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
      >
        <h3 className="text-xs font-semibold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest mb-4">Routine Preferences</h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-white/50 block mb-1.5">Timezone</label>
            <select
              value={settings?.timezone || "Asia/Kolkata"}
              onChange={(e) => updateSetting("timezone", e.target.value)}
              disabled={saving}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:outline-none appearance-none disabled:opacity-50 cursor-pointer"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST - UTC+5:30)</option>
              <option value="America/New_York">America/New_York (EST - UTC-5)</option>
              <option value="Europe/London">Europe/London (GMT - UTC+0)</option>
              <option value="Asia/Tokyo">Asia/Tokyo (JST - UTC+9)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST - UTC-8)</option>
              <option value="Asia/Dubai">Asia/Dubai (GST - UTC+4)</option>
            </select>
          </div>

          <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-white/[0.06]">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-white/80">Weekly behavior digest</p>
              <p className="text-xs text-slate-500 dark:text-[#94a3b8]">Receive correlation insights every Sunday</p>
            </div>
            <Toggle
              on={settings?.emailReports ?? true}
              onToggle={() => updateSetting("emailReports", !settings?.emailReports)}
              saving={saving}
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-white/[0.06]">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-white/80">Daily check-in reminder</p>
              <p className="text-xs text-slate-500 dark:text-[#94a3b8]">Reminder prompt at 9:00 AM</p>
            </div>
            <Toggle
              on={settings?.dailyReminder ?? false}
              onToggle={() => updateSetting("dailyReminder", !settings?.dailyReminder)}
              saving={saving}
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-white/[0.06]">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-white/80">Browser push notifications</p>
              <p className="text-xs text-slate-500 dark:text-[#94a3b8]">Real-time streak alerts on this device</p>
            </div>
            <Toggle
              on={pushEnabled}
              onToggle={async () => {
                setPushBusy(true);
                try {
                  if (pushEnabled) {
                    const ok = await unsubscribeFromPush();
                    if (ok) setPushEnabled(false);
                  } else {
                    const ok = await subscribeToPush();
                    if (ok) setPushEnabled(true);
                  }
                } finally {
                  setPushBusy(false);
                }
              }}
              saving={pushBusy}
            />
          </div>
        </div>
      </motion.div>

      {/* ── Data & Privacy (GDPR) ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
      >
        <h3 className="text-xs font-semibold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest mb-4">Data & Privacy</h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white/80">Export personal data</p>
            <p className="text-xs text-slate-500 dark:text-[#94a3b8] max-w-sm mt-0.5">
              Download a complete JSON export of all your habits, checkins, correlations, and goals.
            </p>
          </div>
          <button
            onClick={handleExportData}
            disabled={exporting}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-white hover:bg-slate-200 dark:hover:bg-[#232742] transition-all disabled:opacity-50 flex-shrink-0"
          >
            {exporting ? "Preparing bundle..." : "📥 Download JSON"}
          </button>
        </div>
      </motion.div>

      {/* ── Session / Sign Out ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14 }}
        className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white/80">Account session</p>
            <p className="text-xs text-slate-500 dark:text-[#94a3b8] mt-0.5">
              Sign out of BehaviorOS on this device.
            </p>
          </div>
          <button
            onClick={() => signOut({ redirectUrl: "/" })}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#1a1d33] hover:bg-slate-100 dark:hover:bg-[#232742] text-xs font-bold text-slate-700 dark:text-white transition-all flex-shrink-0 cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </motion.div>

      {/* ── Danger Zone ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-2xl border border-red-500/20 bg-red-500/[0.02] p-5 sm:p-6"
      >
        <h3 className="text-xs font-semibold text-red-500 uppercase tracking-widest mb-4">Danger Zone</h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-red-600 dark:text-red-400">Permanently delete account</p>
            <p className="text-xs text-slate-500 dark:text-white/30 max-w-sm mt-0.5">
              Permanently purge your account, check-ins, habit logs, and risk models. This cannot be undone.
            </p>
          </div>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-all flex-shrink-0"
          >
            Delete account...
          </button>
        </div>
      </motion.div>

      {/* ── Delete Confirmation Modal ── */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-red-500/20 bg-white dark:bg-[#0f101d] p-6 text-center space-y-4 shadow-2xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-xl mx-auto">
                ⚠️
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Delete your account?</h3>
                <p className="text-xs text-slate-500 dark:text-white/40 mt-1 leading-relaxed">
                  All your tracking history, habits, biometrics, and analytics will be permanently erased. This action is irreversible.
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-600 dark:text-white/50 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white transition-all disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Yes, permanently delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Razorpay Payment Modal ── */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={() => {
          fetchSettings();
        }}
      />
    </div>
  );
}
