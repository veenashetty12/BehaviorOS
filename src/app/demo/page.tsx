"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { SWRConfig } from "swr";
import RiskGauge from "@/components/dashboard/RiskGauge";
import PredictionCard from "@/components/dashboard/PredictionCard";
import CorrelationCard from "@/components/dashboard/CorrelationCard";
import HabitRow from "@/components/dashboard/HabitRow";
import { ComebackCard } from "@/components/dashboard/ComebackCard";
import { HabitHeatmap } from "@/components/analytics/HabitHeatmap";
import { HabitStackCard } from "@/components/analytics/HabitStackCard";
import { TimeOfDayCard } from "@/components/analytics/TimeOfDayCard";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { buildDemoShowcaseData, type DemoHabit } from "@/lib/demo-showcase-data";

const AnalyticsCharts = dynamic(() => import("@/components/analytics/AnalyticsCharts"), {
  ssr: false,
  loading: () => <div className="animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl h-64 w-full" />,
});

type DemoTab = "dashboard" | "analytics" | "reports" | "goals";

export default function DemoShowcasePage() {
  const demo = useMemo(() => buildDemoShowcaseData(), []);
  const [activeTab, setActiveTab] = useState<DemoTab>("dashboard");
  const [habits, setHabits] = useState<DemoHabit[]>(demo.habits);

  const handleHabitUpdate = (
    habitId: string,
    status: "pending" | "completed" | "avoided" | "skipped" | "failed"
  ) => {
    setHabits((prev) => prev.map((h) => (h.id === habitId ? { ...h, status } : h)));
  };

  const completedToday = habits.filter(
    (h) => h.status === "completed" || h.status === "avoided"
  ).length;

  return (
    <SWRConfig
      value={{
        fallback: demo.swrFallback,
        revalidateOnMount: false,
        revalidateOnFocus: false,
        fetcher: () => Promise.resolve({}),
      }}
    >
      <div className="min-h-screen bg-slate-50 dark:bg-[#090a12] text-slate-900 dark:text-[#f8fafc] transition-colors">
        {/* Top Demo Command Bar */}
        <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-[#0d0f1a]/90 backdrop-blur-xl px-4 sm:px-8 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-sm text-white shadow-lg shadow-indigo-600/30">
                  B
                </div>
                <span className="font-semibold text-base tracking-tight">
                  Behavior<span className="text-indigo-600 dark:text-indigo-400">OS</span>
                </span>
              </Link>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                4-Month Interactive Demo (120 Days)
              </span>
            </div>

            {/* View Switcher */}
            <nav aria-label="Demo views" className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-white/[0.04] p-1 border border-slate-200 dark:border-white/[0.07]">
              {(
                [
                  { id: "dashboard", label: "Dashboard" },
                  { id: "analytics", label: "4-Month Analytics" },
                  { id: "reports", label: "Weekly Report" },
                  { id: "goals", label: "Goals" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  id={`demo-tab-${tab.id}`}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-white/50 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              <ThemeToggle />
              <Link
                href="/sign-up"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold shadow-md shadow-indigo-600/25 hover:from-indigo-500 hover:to-violet-500 transition-all"
              >
                Start Free →
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
          {/* 4-Month Summary Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#94a3b8]">
                Active Streak
              </p>
              <p className="text-2xl font-black text-amber-500 mt-1">🔥 {demo.streak} days</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#94a3b8]">
                Total Check-ins
              </p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{demo.totalCheckins} days</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#94a3b8]">
                4-Mo Avg Sleep
              </p>
              <p className="text-2xl font-black text-indigo-500 mt-1">{demo.analytics.avgSleep}h</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#94a3b8]">
                Today&apos;s Progress
              </p>
              <p className="text-2xl font-black text-emerald-500 mt-1">
                {completedToday}/{habits.length} done
              </p>
            </div>
          </div>

          {/* TAB 1: DASHBOARD */}
          {activeTab === "dashboard" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              <div className="lg:col-span-7 space-y-5">
                <RiskGauge
                  score={demo.risk.score}
                  level={demo.risk.level}
                  gated={false}
                  daysNeeded={0}
                  factors={demo.risk.factors}
                  checkin={demo.checkin}
                  onCheckIn={() => {}}
                  onEditCheckIn={() => {}}
                />

                <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      Today&apos;s Habits
                    </h2>
                    <span className="text-xs text-slate-400 dark:text-white/40">
                      Click any habit to test live logging
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {habits.map((h) => (
                      <HabitRow key={h.id} habit={h} onUpdate={handleHabitUpdate} />
                    ))}
                  </div>
                </div>

                {/* 7-Day Consistency Matrix */}
                <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
                    Last 7 Days Consistency
                  </h3>
                  <div className="space-y-2.5">
                    {habits.map((h) => (
                      <div key={h.id} className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-slate-700 dark:text-white/75 truncate w-44">
                          {h.icon} {h.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {demo.last7Days.map((day) => {
                            const st = demo.weekGrid[h.id]?.[day];
                            const cls =
                              st === "completed" || st === "avoided"
                                ? "bg-emerald-500"
                                : st === "failed"
                                ? "bg-rose-500"
                                : st === "skipped"
                                ? "bg-amber-400"
                                : "bg-slate-200 dark:bg-white/10";
                            return <span key={day} title={`${day}: ${st}`} className={`w-6 h-6 rounded-md ${cls}`} />;
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <ComebackCard timezone="UTC" />
                <PredictionCard predictions={demo.predictions} />
                <CorrelationCard correlations={demo.correlations} totalCheckins={demo.totalCheckins} />
              </div>
            </motion.div>
          )}

          {/* TAB 2: 4-MONTH ANALYTICS & ENTRY ANALYSIS */}
          {activeTab === "analytics" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <HabitHeatmap timezone="UTC" />

              <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  Biometric Trends (Sleep &amp; Energy vs Habit Execution)
                </h2>
                <p className="text-xs text-slate-500 dark:text-white/40 mb-4">
                  120-day correlation analysis across 536 logged entries
                </p>
                <AnalyticsCharts
                  trends={demo.analytics.dailyTrends}
                  sleepVsCompletion={demo.analytics.sleepVsCompletion}
                />
              </div>

              {/* Entry & Failure Root-Cause Analysis */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 space-y-4">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Failure Root-Cause Analysis
                  </h2>
                  {demo.failurePatterns.map((fp) => (
                    <div
                      key={fp.habitId}
                      className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-slate-50 dark:bg-white/[0.02] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {fp.habitIcon} {fp.habitName}
                        </span>
                        <span className="text-xs font-bold text-rose-500">
                          Peak slip: {fp.peakFailureDay} ({fp.peakFailureDayRate}%)
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {fp.topReasons.map((r) => (
                          <span
                            key={r.reason}
                            className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10"
                          >
                            {r.reason}: {r.percentage}%
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400">
                        💡 {fp.recommendation}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="space-y-6">
                  <TimeOfDayCard />
                  <HabitStackCard timezone="UTC" />
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: WEEKLY REPORT */}
          {activeTab === "reports" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
                      Rule-Based Behavioral Digest
                    </p>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                      Week of {demo.weeklyReport.weekRange}
                    </h2>
                  </div>
                  <div className="px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 font-black text-lg">
                    {demo.weeklyReport.completionRate}% Completion
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {demo.weeklyReport.insights.map((ins) => (
                    <div
                      key={ins.title}
                      className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-slate-50 dark:bg-white/[0.02] p-4"
                    >
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
                        {ins.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-white/55 leading-relaxed">
                        {ins.description}
                      </p>
                    </div>
                  ))}
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                  4-Month Per-Habit Entry Breakdown
                </h3>
                <div className="space-y-3">
                  {demo.analytics.habitStats.map((h) => (
                    <div key={h.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>
                          {h.icon} {h.name}{" "}
                          <span className="text-slate-400 font-normal">({h.totalLogs} entries)</span>
                        </span>
                        <span className="text-emerald-500">{h.completionRate}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${h.completionRate}%`, backgroundColor: h.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: GOALS */}
          {activeTab === "goals" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {demo.goals.map((g) => (
                <div
                  key={g.id}
                  className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">{g.title}</h2>
                      <p className="text-xs text-slate-500 dark:text-white/45 mt-1">{g.outcomeMetric}</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                      {g.progress}%
                    </span>
                  </div>

                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                      style={{ width: `${g.progress}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {g.habits.map((hb) => (
                      <span
                        key={hb}
                        className="px-2.5 py-1 rounded-lg text-xs bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-white/75"
                      >
                        {hb}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </main>
      </div>
    </SWRConfig>
  );
}
