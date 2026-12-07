"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useUser } from "@clerk/nextjs";
import { useAPI } from "@/lib/use-api";

interface ReportInsight {
  type: "positive" | "warning" | "insight";
  title: string;
  description: string;
}

interface HabitBreakdown {
  name: string;
  icon: string;
  completionRate: number;
  trend: string;
  failureReason: string | null;
}

interface ReportData {
  gated: boolean;
  daysNeeded: number;
  totalDays: number;
  weekStart?: string;
  weekEnd?: string;
  weekOffset?: number;
  summary: { completionRate: number; avgSleep: number; avgEnergy: number; dominantMood: string } | null;
  insights: ReportInsight[];
  habitBreakdown: HabitBreakdown[];
  coachingNarrative?: string;
}

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl ${className}`} />;
}

const insightStyles: Record<string, { bg: string; border: string; icon: string; text: string }> = {
  positive: {
    bg: "bg-emerald-50 dark:bg-[#121422]",
    border: "border-emerald-200 dark:border-emerald-500/30",
    icon: "✅",
    text: "text-emerald-700 dark:text-emerald-400 font-bold",
  },
  warning: {
    bg: "bg-amber-50 dark:bg-[#121422]",
    border: "border-amber-200 dark:border-amber-500/30",
    icon: "⚠️",
    text: "text-amber-700 dark:text-amber-400 font-bold",
  },
  insight: {
    bg: "bg-indigo-50 dark:bg-[#121422]",
    border: "border-indigo-200 dark:border-indigo-500/30",
    icon: "💡",
    text: "text-indigo-700 dark:text-indigo-300 font-bold",
  },
};

const moodEmoji: Record<string, string> = {
  happy: "😊",
  excited: "🤩",
  neutral: "😐",
  tired: "😴",
  stressed: "😤",
};

export default function ReportsPage() {
  const { user } = useUser();
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [copiedShare, setCopiedShare] = useState(false);
  const { data, loading } = useAPI<ReportData>(`/api/reports?offset=${weekOffset}`);
  const [expandedHabit, setExpandedHabit] = useState<string | null>(null);

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!data) return null;

  // Gated state — not enough data
  if (data.gated) {
    return (
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Weekly Intelligence Digest</h1>
          <p className="text-sm text-slate-500 dark:text-white/40 mt-0.5">Automated behavioral analysis and recommendations</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-8 text-center shadow-sm dark:shadow-none"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-[#1a1d33] border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center text-3xl mx-auto mb-4">
            🔒
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
            Report unlocks in {data.daysNeeded} more day{data.daysNeeded === 1 ? "" : "s"}
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#94a3b8] mb-6 max-w-sm mx-auto">
            Our engine requires at least 3 days of tracking data to formulate credible behavioral trends.
          </p>

          {/* Progress */}
          <div className="w-full max-w-xs mx-auto h-2 rounded-full bg-slate-100 dark:bg-[#1a1d33]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((data.totalDays / 3) * 100, 100)}%` }}
              transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
            />
          </div>
          <p className="text-xs font-semibold text-slate-400 dark:text-white/40 mt-3">{data.totalDays} of 3 days logged</p>
        </motion.div>
      </div>
    );
  }

  const s = data.summary!;

  return (
    <div className="space-y-6">
      {/* Header with Week Selector */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Weekly Intelligence Digest</h1>
          <p className="text-sm text-slate-500 dark:text-white/40 mt-0.5">Your behavioral analytics and habit patterns</p>
        </div>

        {/* Week navigation controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] text-xs font-bold text-slate-700 dark:text-white/80 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-all cursor-pointer flex items-center gap-1 shadow-xs"
            title="View previous week"
          >
            <span>←</span>
            <span>Older</span>
          </button>
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.04] text-xs font-semibold text-slate-700 dark:text-white/70 border border-slate-200 dark:border-white/[0.06] whitespace-nowrap">
            {weekOffset === 0 ? "Current Week" : `${weekOffset}w ago`}
            {data?.weekStart && data?.weekEnd && (
              <span className="text-slate-400 dark:text-white/40 ml-1.5 font-normal">
                ({new Date(data.weekStart).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - {new Date(data.weekEnd).toLocaleDateString("en-US", { month: "short", day: "numeric" })})
              </span>
            )}
          </span>
          <button
            onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
            disabled={weekOffset === 0}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] text-xs font-bold text-slate-700 dark:text-white/80 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 shadow-xs"
            title="View newer week"
          >
            <span>Newer</span>
            <span>→</span>
          </button>
          {user?.id && (
            <button
              onClick={async () => {
                const url = `${window.location.origin}/api/og/report?userId=${encodeURIComponent(user.id)}`;
                try {
                  await navigator.clipboard.writeText(url);
                  setCopiedShare(true);
                  setTimeout(() => setCopiedShare(false), 2000);
                } catch {
                  window.open(url, "_blank");
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              title="Copy shareable report card image URL"
            >
              <span>{copiedShare ? "✓ Copied!" : "📤 Share Card"}</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* Score Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 shadow-sm dark:shadow-none"
      >
        <p className="text-[10px] font-bold text-indigo-600 dark:text-purple-400 uppercase tracking-widest mb-4">
          ⚡ Overall Completion Rate
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Big score */}
          <div className="text-center sm:text-left">
            <motion.p
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
              className="text-4xl sm:text-5xl font-black"
              style={{
                color: s.completionRate >= 70 ? "#16a34a" : s.completionRate >= 40 ? "#d97706" : "#dc2626",
              }}
            >
              {s.completionRate}%
            </motion.p>
            <p className="text-xs font-semibold text-slate-400 dark:text-white/30 mt-1">Consistency score</p>
          </div>

          {/* Stats */}
          <div className="flex-1 space-y-2.5 w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-white/[0.05] pt-4 sm:pt-0 sm:pl-6">
            <div className="flex items-center gap-2.5">
              <span className="text-base">😴</span>
              <span className="text-sm font-semibold text-slate-700 dark:text-white/70">{s.avgSleep.toFixed(1)}h average sleep</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-base">⚡</span>
              <span className="text-sm font-semibold text-slate-700 dark:text-white/70">{s.avgEnergy.toFixed(1)}/10 average energy</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-base">{moodEmoji[s.dominantMood] || "😐"}</span>
              <span className="text-sm font-semibold text-slate-700 dark:text-white/70 capitalize">{s.dominantMood} dominant mood</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Behavioral Coach Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="rounded-3xl border border-indigo-200 dark:border-indigo-500/25 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/50 dark:from-indigo-500/[0.08] dark:via-[#121422] dark:to-violet-500/[0.06] p-6 shadow-sm dark:shadow-none"
      >
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-sm text-white shadow-sm shadow-indigo-600/25">
            🧠
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">AI Behavioral Coach</h3>
            <p className="text-[11px] text-slate-500 dark:text-[#94a3b8]">
              Root-cause pattern analysis &amp; next-week experiment
            </p>
          </div>
        </div>

        {data.coachingNarrative ? (
          <div className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
            {data.coachingNarrative}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-[#94a3b8] leading-relaxed">
            Add <code className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-white/[0.08] text-indigo-600 dark:text-indigo-300 font-mono">OPENAI_API_KEY</code> to your environment to unlock personalized GPT-4o-mini weekly coaching narratives.
          </p>
        )}
      </motion.div>

      {/* Insights */}
      {(data.insights?.length ?? 0) > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-3">
          <h3 className="text-xs font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest px-1">
            Engineered Behavioral Insights
          </h3>
          {(data.insights || []).map((insight, i) => {
            const style = insightStyles[insight.type] || insightStyles.insight;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.06 }}
                className={`rounded-2xl border ${style.border} ${style.bg} p-4 sm:p-5 shadow-xs`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-base flex-shrink-0 mt-0.5">{style.icon}</span>
                  <div>
                    <p className={`text-xs font-bold ${style.text}`}>{insight.title}</p>
                    <p className="text-xs text-slate-600 dark:text-white/60 mt-1 leading-relaxed font-medium">
                      {insight.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Habit Breakdown */}
      {(data.habitBreakdown?.length ?? 0) > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
        >
          <h3 className="text-xs font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest mb-3">
            Individual Habit Breakdown
          </h3>
          <div className="space-y-2">
            {(data.habitBreakdown || []).map((habit, i) => (
              <button
                key={i}
                onClick={() => setExpandedHabit(expandedHabit === habit.name ? null : habit.name)}
                className="w-full text-left p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/[0.04]"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{habit.icon || "📌"}</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white/80 flex-1 truncate">{habit.name}</span>
                  <span
                    className="text-xs font-black"
                    style={{
                      color:
                        habit.completionRate >= 70 ? "#16a34a" : habit.completionRate >= 40 ? "#d97706" : "#dc2626",
                    }}
                  >
                    {habit.completionRate}%
                  </span>
                  <span className="text-xs text-slate-400 dark:text-white/30 font-bold">
                    {habit.trend === "up" ? "↗" : habit.trend === "down" ? "↘" : "→"}
                  </span>
                </div>
                {expandedHabit === habit.name && habit.failureReason && (
                  <p className="text-xs text-slate-500 dark:text-white/40 mt-2 pl-9 font-medium">
                    Top recorded trigger: <span className="font-semibold text-rose-500">{habit.failureReason}</span>
                  </p>
                )}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
