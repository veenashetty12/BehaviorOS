"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import RiskGauge from "@/components/dashboard/RiskGauge";
import PredictionCard from "@/components/dashboard/PredictionCard";
import CorrelationCard from "@/components/dashboard/CorrelationCard";
import HabitRow from "@/components/dashboard/HabitRow";
import CheckInModal from "@/components/dashboard/CheckInModal";
import OnboardingWizard from "@/components/dashboard/OnboardingWizard";
import { ComebackCard } from "@/components/dashboard/ComebackCard";
import { useAPI } from "@/lib/use-api";

// ── Types ──
interface HabitData {
  id: string;
  name: string;
  category: string;
  habitType: string;
  color: string;
  icon: string | null;
  status: "completed" | "skipped" | "failed" | "avoided" | "pending";
  failureReason: string | null;
  riskScore: number;
  riskLevel: string;
}

interface CheckinData {
  mood: string;
  energyLevel: number;
  sleepHours: number;
}

interface RiskData {
  score: number;
  level: string;
  factors: { reason: string; weight: number }[];
  dataPoints: number;
  gated: boolean;
  daysUntilRisk: number;
}

interface PredictionData {
  habitId: string;
  habitName: string;
  habitIcon: string;
  riskScore: number;
  riskLevel: string;
  riskFactors: { factor: string; impact: number }[];
  recommendation: string | null;
}

interface CorrelationData {
  variableA: string;
  variableB: string;
  correlationValue: number;
  sampleSize: number;
  insight: string;
  strengthLabel: string;
}

interface WeekGridData {
  [habitId: string]: { [date: string]: string };
}

interface DashboardData {
  habits: HabitData[];
  checkin: CheckinData | null;
  risk: RiskData;
  weekGrid: WeekGridData;
  last7Days: string[];
  streak: number;
  totalCheckins: number;
  correlation: { insight: string; strengthLabel: string; sampleSize: number } | null;
  correlationDaysNeeded: number;
  predictions: PredictionData[];
  correlations: CorrelationData[];
  onboardingCompleted?: boolean;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function getTodayDate() {
  return new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
}

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-xl ${className}`} />;
}

export default function DashboardPage() {
  const { data, error, loading, refresh, mutate } = useAPI<DashboardData>("/api/dashboard");
  const [showCheckin, setShowCheckin] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [actionError, setActionError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState("");
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState("");

  const handleSeedDemoData = async () => {
    setSeeding(true);
    setActionError("");
    try {
      const res = await fetch("/api/demo/seed", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Failed to load demo data");
      setSeedSuccess("⚡ 14 days of sample intelligence loaded! Risk Gauge, Correlations & Predictions are now live.");
      setTimeout(() => setSeedSuccess(""), 6000);
      refresh();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : "Failed to load sample data");
      setTimeout(() => setActionError(""), 3500);
    } finally {
      setSeeding(false);
    }
  };

  const handleClearDemoData = async () => {
    if (resetConfirmText !== "DELETE") return;
    setSeeding(true);
    try {
      const res = await fetch("/api/demo/clear", { method: "POST" });
      if (!res.ok) throw new Error("Failed to clear data");
      setShowResetModal(false);
      setResetConfirmText("");
      setSeedSuccess("Clean slate restored. You can now track your own personal habits.");
      setTimeout(() => setSeedSuccess(""), 4000);
      refresh();
    } catch {
      setActionError("Failed to clear data");
      setTimeout(() => setActionError(""), 3000);
    } finally {
      setSeeding(false);
    }
  };

  // Automatically prompt onboarding if new user has 0 habits and hasn't finished onboarding
  useEffect(() => {
    if (data && data.onboardingCompleted === false && data.habits.length === 0) {
      setShowOnboarding(true);
    }
  }, [data]);

  // ── Habit log: instantaneous (0ms) optimistic update + background sync ──
  const handleHabitUpdate = async (habitId: string, status: string, reason?: string, date?: string) => {
    if (!data) return;

    // 1. Prepare optimistic data copy
    const updatedHabits = data.habits.map((h) =>
      h.id === habitId
        ? {
            ...h,
            status: status as HabitData["status"],
            failureReason: reason || null,
          }
        : h
    );

    // Synchronize both today's habit status and today's column in the 7-day matrix
    const targetDate = date || (data.last7Days && data.last7Days.length > 0 ? data.last7Days[data.last7Days.length - 1] : undefined);
    const updatedWeekGrid = targetDate
      ? {
          ...data.weekGrid,
          [habitId]: {
            ...(data.weekGrid[habitId] || {}),
            [targetDate]: status,
          },
        }
      : data.weekGrid;

    const optimisticData: DashboardData = {
      ...data,
      habits: updatedHabits,
      weekGrid: updatedWeekGrid,
    };

    // 2. INSTANT UI UPDATE (0ms) — immediately re-render screen with green checkmark
    mutate({ success: true, data: optimisticData }, false);

    // 3. Send remote database sync in background
    try {
      const res = await fetch(`/api/habits/${habitId}/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          failureReason: reason,
          notes: date ? `Backfilled for ${date}` : undefined,
          date,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to update habit log");
      }

      // Revalidate in background to keep ML engines synced without locking the UI
      refresh();
    } catch {
      // Rollback to original data on network failure
      mutate({ success: true, data }, false);
      setActionError("Failed to update status. Please try again.");
      setTimeout(() => setActionError(""), 3000);
    }
  };

  // ── Check-in complete ──
  const handleCheckinComplete = async (checkin: { mood: string; energy: number; sleep: number }) => {
    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: checkin.mood,
          energyLevel: checkin.energy,
          sleepHours: checkin.sleep,
        }),
      });
      if (res.ok) {
        setShowCheckin(false);
        refresh(); // Revalidate — engines recompute in background
      }
    } catch {
      // Keep modal open
    }
  };

  // ── Loading ──
  if (loading && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-44 w-full rounded-3xl" />
        <Skeleton className="h-28 w-full rounded-3xl" />
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-2xl" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-red-500/10 border border-rose-200 dark:border-red-500/20 flex items-center justify-center text-2xl mb-4">
          ⚠️
        </div>
        <p className="text-sm font-bold text-slate-800 dark:text-white/80 mb-1">
          {typeof error === "string" ? error : "Failed to load dashboard"}
        </p>
        <button
          onClick={() => refresh()}
          className="mt-3 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/20"
        >
          Try again →
        </button>
      </div>
    );
  }

  if (!data) return null;

  const goodHabits = data.habits.filter((h) => h.habitType === "good");
  const badHabits = data.habits.filter((h) => h.habitType === "bad");
  const goodDone = goodHabits.filter((h) => h.status === "completed").length;
  const badAvoided = badHabits.filter((h) => h.status === "avoided").length;
  const hasHabits = data.habits.length > 0;
  const totalDoneToday = goodDone + badAvoided;

  return (
    <div className="space-y-6">
      {/* ── Executive Header ── */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {getGreeting()} 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-white/40 mt-0.5">{getTodayDate()}</p>
        </div>
        <div className="flex items-center gap-3">
          {hasHabits && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.06] text-xs font-semibold text-slate-700 dark:text-white/70">
              <span>🎯</span>
              <span>
                {totalDoneToday} of {data.habits.length} logged today
              </span>
            </div>
          )}
          {data.streak > 0 && (
            <div className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl px-3 py-1.5">
              <span className="text-base">🔥</span>
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400">{data.streak}</span>
              <span className="text-xs text-amber-600/70 dark:text-amber-400/60 font-medium">days</span>
            </div>
          )}
          <button
            onClick={() => setShowOnboarding(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 transition-all cursor-pointer shadow-xs"
            title="Open Setup Guide & Unlock Roadmap"
          >
            <span>✨</span>
            <span>Setup Guide</span>
          </button>
          {hasHabits ? (
            <button
              onClick={() => {
                setResetConfirmText("");
                setShowResetModal(true);
              }}
              disabled={seeding}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-white/40 dark:hover:text-rose-400 border border-slate-200 dark:border-white/[0.08] hover:border-rose-200 dark:hover:border-rose-500/30 transition-all cursor-pointer"
              title="Reset data back to clean slate"
            >
              <span>🗑️</span>
              <span>Reset Data</span>
            </button>
          ) : (
            <button
              onClick={handleSeedDemoData}
              disabled={seeding}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600/15 to-indigo-600/15 hover:from-purple-600/25 hover:to-indigo-600/25 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 transition-all cursor-pointer shadow-xs"
              title="Seed 14 days of realistic developer habits to test AI engines"
            >
              <span>⚡</span>
              <span>{seeding ? "Generating..." : "Demo Intelligence"}</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* ── HERO: Risk Gauge ── */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <RiskGauge
          score={data.risk.score}
          level={data.risk.level}
          gated={data.risk.gated}
          daysNeeded={data.risk.daysUntilRisk}
          factors={data.risk.factors}
          checkin={
            data.checkin
              ? { mood: data.checkin.mood, energy: data.checkin.energyLevel, sleep: data.checkin.sleepHours }
              : null
          }
          onCheckIn={() => setShowCheckin(true)}
          onEditCheckIn={() => setShowCheckin(true)}
        />
      </motion.div>

      {/* ── Predictions Card ── */}
      {data.predictions?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <PredictionCard predictions={data.predictions} />
        </motion.div>
      )}

      {/* ── Empty state: no habits ── */}
      {!hasHabits && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl border border-dashed border-slate-300 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-10 text-center shadow-sm"
        >
          <div className="text-4xl mb-3">🎯</div>
          <p className="text-base font-bold text-slate-900 dark:text-white mb-1">Create your first habit</p>
          <p className="text-xs text-slate-500 dark:text-[#94a3b8] mb-5">
            Start tracking rituals you want to build and habits you want to break.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => setShowOnboarding(true)}
              className="inline-flex px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition-all min-h-[44px] items-center gap-1.5 cursor-pointer"
            >
              <span>✨</span>
              <span>Start Setup Wizard (1 min)</span>
            </button>
            <a
              href="/habits"
              className="inline-flex px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] text-slate-700 dark:text-white/80 text-xs font-bold transition-all min-h-[44px] items-center"
            >
              Custom habits →
            </a>
          </div>
        </motion.div>
      )}

      {/* ── Build Habits ── */}
      {goodHabits.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h2 className="text-xs font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">
              Build Routines ({goodHabits.length})
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-white/30">
              {goodDone} of {goodHabits.length} done
            </span>
          </div>
          <div className="space-y-1.5">
            {goodHabits.map((habit, i) => (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14 + i * 0.03 }}
              >
                <HabitRow
                  habit={{
                    ...habit,
                    icon: habit.icon || "📌",
                    riskScore: habit.riskScore,
                    riskLevel: habit.riskLevel,
                  }}
                  onUpdate={handleHabitUpdate}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Break Habits ── */}
      {badHabits.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h2 className="text-xs font-bold text-rose-600 dark:text-red-400 uppercase tracking-widest">
              Break Habits ({badHabits.length})
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-white/30">
              {badAvoided} of {badHabits.length} resisted
            </span>
          </div>
          <div className="space-y-1.5">
            {badHabits.map((habit, i) => (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.03 }}
              >
                <HabitRow
                  habit={{
                    ...habit,
                    icon: habit.icon || "🚫",
                    riskScore: habit.riskScore,
                    riskLevel: habit.riskLevel,
                  }}
                  onUpdate={handleHabitUpdate}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Interactive 7-Day Matrix ── */}
      {hasHabits && data.last7Days.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="rounded-3xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-white/[0.02] p-5 sm:p-6 shadow-sm dark:shadow-none overflow-x-auto"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">
              Interactive 7-Day Matrix
            </h3>
            <span className="text-[11px] text-slate-400 dark:text-white/30">
              Weekly consistency overview • Today is active
            </span>
          </div>

          <div className="min-w-[340px]">
            {/* Day headers */}
            <div className="flex items-center mb-2.5 pb-2 border-b border-slate-100 dark:border-white/[0.04]">
              <div className="w-28 flex-shrink-0 text-[11px] font-bold text-slate-400 dark:text-white/30 uppercase">
                Habit
              </div>
              {data.last7Days.map((d, idx) => {
                const isToday = idx === data.last7Days.length - 1;
                return (
                  <div key={d} className={`flex-1 text-center text-xs font-bold ${isToday ? "text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-white/40"}`}>
                    <div>{isToday ? "Today" : new Date(d + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" })}</div>
                    <div className={`text-[10px] font-normal -mt-0.5 ${isToday ? "text-indigo-500 font-bold" : "text-slate-400 dark:text-white/20"}`}>
                      {new Date(d + "T00:00:00").getDate()}
                    </div>
                  </div>
                );
              })}
              <div className="w-12 flex-shrink-0 text-right text-[11px] font-bold text-slate-400 dark:text-white/30">
                Rate
              </div>
            </div>

            {/* Rows */}
            {data.habits.map((habit) => (
              <div key={habit.id} className="flex items-center py-2 border-b border-slate-50 dark:border-white/[0.02] last:border-none">
                <div className="w-28 flex-shrink-0 text-xs font-semibold text-slate-800 dark:text-white/70 truncate pr-2 flex items-center gap-1.5">
                  <span>{habit.icon || "📌"}</span>
                  <span className="truncate">{habit.name}</span>
                </div>
                {data.last7Days.map((d, idx) => {
                  const isToday = idx === data.last7Days.length - 1;
                  const status = data.weekGrid[habit.id]?.[d] || "missed";
                  let bg = "bg-slate-100 dark:bg-white/[0.04] text-slate-400 dark:text-white/20";
                  let symbol = "";
                  if (status === "completed" || status === "avoided") {
                    bg = "bg-emerald-500 text-white shadow-xs";
                    symbol = "✓";
                  } else if (status === "failed") {
                    bg = "bg-rose-500 text-white shadow-xs";
                    symbol = "✕";
                  } else if (status === "skipped") {
                    bg = "bg-slate-300 dark:bg-white/[0.12] text-slate-700 dark:text-white/60";
                    symbol = "—";
                  }

                  // Past days: clean read-only visual indicator (no accidental clicks on past dates)
                  if (!isToday) {
                    return (
                      <div key={d} className="flex-1 flex justify-center">
                        <div
                          className={`w-6 h-6 rounded-lg ${bg} text-[11px] font-bold flex items-center justify-center select-none`}
                          title={`${d}: ${status}`}
                        >
                          {symbol}
                        </div>
                      </div>
                    );
                  }

                  // For TODAY only: active click-to-toggle
                  const nextStatus =
                    status === "missed" || status === "skipped"
                      ? habit.habitType === "good"
                        ? "completed"
                        : "avoided"
                      : status === "completed" || status === "avoided"
                      ? "failed"
                      : "pending";

                  const reason = nextStatus === "failed" ? "missed past schedule" : undefined;

                  return (
                    <div key={d} className="flex-1 flex justify-center">
                      <button
                        onClick={() => handleHabitUpdate(habit.id, nextStatus, reason)}
                        className={`w-6 h-6 rounded-lg ${bg} text-[11px] font-bold flex items-center justify-center hover:scale-110 transition-all cursor-pointer ring-2 ring-indigo-500/40`}
                        title={`Today: click to toggle`}
                      >
                        {symbol}
                      </button>
                    </div>
                  );
                })}
                <div className="w-12 flex-shrink-0 text-right text-xs font-bold text-slate-500 dark:text-white/30">
                  {Object.values(data.weekGrid[habit.id] || {}).filter(
                    (s) => s === "completed" || s === "avoided"
                  ).length}
                  /7
                </div>
              </div>
            ))}

            {/* Legend */}
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 dark:border-white/[0.04] flex-wrap">
              <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/40">
                <span className="w-3 h-3 rounded bg-emerald-500 inline-block text-[9px] text-white text-center leading-3 font-bold">✓</span> Done / Resisted
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/40">
                <span className="w-3 h-3 rounded bg-rose-500 inline-block text-[9px] text-white text-center leading-3 font-bold">✕</span> Slipped
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/40">
                <span className="w-3 h-3 rounded bg-slate-300 dark:bg-white/[0.12] inline-block text-[9px] text-center leading-3 font-bold">—</span> Skipped
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-white/40">
                <span className="w-3 h-3 rounded bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] inline-block" /> No record
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Streak Recovery Card ── */}
      <ComebackCard />

      {/* ── Correlation Card ── */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}>
        <CorrelationCard correlations={data.correlations || []} totalCheckins={data.totalCheckins} />
      </motion.div>

      {/* ── Feedback Toasts ── */}
      <AnimatePresence>
        {actionError && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-red-500 text-white text-xs font-semibold shadow-lg backdrop-blur-sm"
          >
            {actionError}
          </motion.div>
        )}
        {seedSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-indigo-600 text-white text-xs font-bold shadow-xl shadow-indigo-600/30 backdrop-blur-sm border border-indigo-400/30 flex items-center gap-2"
          >
            <span>✓</span>
            <span>{seedSuccess}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Check-in Modal ── */}
      <AnimatePresence>
        {showCheckin && (
          <CheckInModal
            onClose={() => setShowCheckin(false)}
            onComplete={handleCheckinComplete}
            initialData={
              data?.checkin
                ? {
                    mood: data.checkin.mood,
                    energy: data.checkin.energyLevel,
                    sleep: data.checkin.sleepHours,
                  }
                : null
            }
          />
        )}
      </AnimatePresence>

      {/* ── Onboarding Wizard ── */}
      <AnimatePresence>
        {showOnboarding && (
          <OnboardingWizard
            isOpen={showOnboarding}
            onClose={() => setShowOnboarding(false)}
            onComplete={() => {
              setShowOnboarding(false);
              refresh();
            }}
          />
        )}
      </AnimatePresence>

      {/* ── Reset Data Confirmation Modal ── */}
      <AnimatePresence>
        {showResetModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            onClick={() => !seeding && setShowResetModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-white dark:bg-[#121422] p-6 shadow-2xl space-y-4"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Permanently reset all habit data?
                </h3>
                <p className="text-xs text-slate-600 dark:text-white/60 mt-1.5 leading-relaxed">
                  This permanently deletes all of your habits, daily logs, check-ins, goals, and computed insights. Type{" "}
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400">DELETE</span> to confirm.
                </p>
              </div>
              <input
                type="text"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
                placeholder="Type DELETE"
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/50"
              />
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => setShowResetModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={seeding || resetConfirmText !== "DELETE"}
                  onClick={handleClearDemoData}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
                >
                  {seeding ? "Deleting..." : "Reset All Data"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
