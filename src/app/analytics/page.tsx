"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useAPI } from "@/lib/use-api";
import { HabitHeatmap } from "@/components/analytics/HabitHeatmap";
import { HabitStackCard } from "@/components/analytics/HabitStackCard";
import { TimeOfDayCard } from "@/components/analytics/TimeOfDayCard";

// Lazy load Recharts — saves 40KB on initial load for mobile
const RechartsCharts = dynamic(() => import("@/components/analytics/AnalyticsCharts"), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl h-64 w-full" />,
});

interface AnalyticsData {
  totalCheckins: number;
  moodCounts: Record<string, number>;
  dailyTrends: { date: string; mood: string; energy: number; sleep: number; completionRate: number | null }[];
  habitStats: { id: string; name: string; icon: string; color: string; habitType: string; totalLogs: number; completionRate: number; failureRate: number }[];
  sleepVsCompletion: { range: string; avgCompletion: number; days: number }[];
  avgEnergy: number;
  avgSleep: number;
}

function Skeleton({ className }: { className: string }) {
  return <div className={`animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-xl ${className}`} />;
}

export default function AnalyticsPage() {
  const { data, error, loading } = useAPI<AnalyticsData>("/api/analytics");
  const [activeTab, setActiveTab] = useState<"overview" | "habits" | "correlations">("overview");

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-3xl" />
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="text-4xl mb-3">📊</div>
        <p className="text-sm font-bold text-slate-800 dark:text-white/80">Failed to load analytics</p>
      </div>
    );
  }

  if (!data) return null;

  const totalMoods = Object.values(data.moodCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-white/40 mt-0.5">Your behavioral trends and routine metrics over time</p>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">Check-ins</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{data.totalCheckins}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">Avg Sleep</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {data.avgSleep.toFixed(1)}
            <span className="text-sm text-slate-400 dark:text-[#94a3b8] font-semibold">h</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">Avg Energy</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {data.avgEnergy.toFixed(1)}
            <span className="text-sm text-slate-400 dark:text-[#94a3b8] font-semibold">/10</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">Active Habits</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{data.habitStats.length}</p>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#121422] border border-slate-200 dark:border-white/[0.08] w-full sm:w-auto self-start"
      >
        {(["overview", "habits", "correlations"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === tab
                ? "bg-white dark:bg-[#1a1d33] text-indigo-700 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-[#94a3b8] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {tab === "overview" ? "📈 Overview" : tab === "habits" ? "🎯 Habits Breakdown" : "🔗 Correlation Analysis"}
          </button>
        ))}
      </motion.div>

      {/* Tab Content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
        {activeTab === "overview" && (
          <div className="space-y-4">
            {/* Mood Distribution */}
            <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none">
              <h3 className="text-xs font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest mb-4">
                Mood Distribution
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(data.moodCounts).map(([mood, count]) => {
                  const pct = totalMoods > 0 ? Math.round((count / totalMoods) * 100) : 0;
                  const emojis: Record<string, string> = {
                    happy: "😊",
                    excited: "🤩",
                    neutral: "😐",
                    tired: "😴",
                    stressed: "😤",
                  };
                  return (
                    <div key={mood} className="text-center">
                      <div className="text-2xl mb-1">{emojis[mood] || "😐"}</div>
                      <div className="w-full h-16 rounded-xl bg-slate-100 dark:bg-white/[0.04] relative overflow-hidden">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${pct}%` }}
                          transition={{ duration: 0.6, delay: 0.2 }}
                          className="absolute bottom-0 w-full rounded-xl bg-indigo-500"
                        />
                      </div>
                      <p className="text-xs font-bold text-slate-700 dark:text-white/50 mt-1">{pct}%</p>
                      <p className="text-[10px] text-slate-400 dark:text-white/30 capitalize">{mood}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recharts — Energy & Sleep Trends */}
            {data.dailyTrends.length > 0 && (
              <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none">
                <h3 className="text-xs font-bold text-slate-500 dark:text-[#94a3b8] uppercase tracking-widest mb-4">
                  Energy & Sleep Trends
                </h3>
                <RechartsCharts trends={data.dailyTrends} sleepVsCompletion={data.sleepVsCompletion} />
              </div>
            )}

            {/* 365-Day Activity Heatmap */}
            <HabitHeatmap />
          </div>
        )}

        {activeTab === "habits" && (
          <div className="space-y-3">
            {data.habitStats.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-3xl mb-2">🎯</div>
                <p className="text-sm font-medium text-slate-500 dark:text-[#94a3b8]">No habit logs available yet</p>
              </div>
            ) : (
              data.habitStats.map((habit, i) => (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 sm:p-5 shadow-sm dark:shadow-none"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xl">{habit.icon || "📌"}</span>
                    <span className="text-sm font-bold text-slate-800 dark:text-white flex-1">{habit.name}</span>
                    <span
                      className="text-xs font-black"
                      style={{
                        color:
                          habit.completionRate >= 70 ? "#10b981" : habit.completionRate >= 40 ? "#f59e0b" : "#ef4444",
                      }}
                    >
                      {habit.completionRate}% completion
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-[#1a1d33]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${habit.completionRate}%` }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.05 }}
                      className="h-full rounded-full"
                      style={{ background: habit.color || "#6366f1" }}
                    />
                  </div>
                  <div className="flex items-center gap-4 mt-2.5">
                    <span className="text-[11px] text-slate-500 dark:text-[#94a3b8] font-medium">
                      {habit.totalLogs} check-ins
                    </span>
                    {habit.failureRate > 0 && (
                      <span className="text-[11px] text-rose-500 font-semibold">{habit.failureRate}% failure</span>
                    )}
                    <span className="text-[11px] text-slate-400 dark:text-white/40 capitalize ml-auto font-medium">
                      {habit.habitType}
                    </span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}

        {activeTab === "correlations" && (
          <div className="space-y-4">
            {/* Sleep vs Completion */}
            <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none">
              <h3 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <span>🔗</span> Sleep vs Completion Rate
              </h3>
              {data.sleepVsCompletion.length === 0 ? (
                <p className="text-xs text-slate-400 dark:text-[#94a3b8] py-4 text-center">Not enough data points yet</p>
              ) : (
                <div className="space-y-2.5">
                  {data.sleepVsCompletion.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-slate-700 dark:text-white/70 w-20 shrink-0">
                        {item.range}
                      </span>
                      <div className="flex-1 h-8 rounded-xl bg-slate-100 dark:bg-[#1a1d33] overflow-hidden relative">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.avgCompletion}%` }}
                          transition={{ duration: 0.6, delay: 0.1 + i * 0.1 }}
                          className="h-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-700 dark:text-white">
                          {item.avgCompletion}% ({item.days} days)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Insight */}
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/25 bg-indigo-50/50 dark:bg-[#16192e] p-5">
              <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1.5">
                💡 Key Behavioral Lever
              </p>
              <p className="text-xs text-slate-700 dark:text-white/80 leading-relaxed font-medium">
                {data.sleepVsCompletion.length >= 2
                  ? `You complete ${
                      data.sleepVsCompletion[data.sleepVsCompletion.length - 1]?.avgCompletion || 0
                    }% of habits with more sleep vs ${
                      data.sleepVsCompletion[0]?.avgCompletion || 0
                    }% with less. Sleep duration is your primary behavioral driver.`
                  : "Keep logging daily check-ins. Correlation insights become statistically significant after 14+ days."}
              </p>
            </div>

            {/* Habit Stacking Suggestions */}
            <HabitStackCard />

            {/* Time-of-Day Performance */}
            <TimeOfDayCard />
          </div>
        )}
      </motion.div>
    </div>
  );
}
