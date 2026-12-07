"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HabitItem from "./HabitItem";

type HabitStatus = "completed" | "skipped" | "failed" | "pending" | "avoided";

interface Habit {
  id: string;
  name: string;
  category: string;
  habitType: string;
  color: string;
  icon: string;
  riskScore: number;
  riskLevel: string;
  status: HabitStatus;
}

interface HabitListProps {
  habits: Habit[];
  onUpdate: (id: string, status: HabitStatus) => void;
}

export default function HabitList({ habits, onUpdate }: HabitListProps) {
  const [activeTab, setActiveTab] = useState<"good" | "bad">("good");

  const goodHabits = habits.filter(h => h.habitType === "good");
  const badHabits = habits.filter(h => h.habitType === "bad");
  const current = activeTab === "good" ? goodHabits : badHabits;

  const goodDone = goodHabits.filter(h => h.status === "completed").length;
  const badAvoided = badHabits.filter(h => h.status === "avoided").length;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#121422] shadow-sm dark:shadow-none overflow-hidden">
      {/* Header + Tabs */}
      <div className="px-5 pt-5 pb-0">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white/90">Today&apos;s Habits</h3>
          <span className="text-xs text-slate-500 dark:text-white/40">
            {activeTab === "good"
              ? `${goodDone}/${goodHabits.length} done`
              : `${badAvoided}/${badHabits.length} avoided`}
          </span>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-white/[0.03] rounded-xl border border-slate-200 dark:border-white/[0.05] mb-5">
          <button
            onClick={() => setActiveTab("good")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === "good"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-indigo-500/20 dark:text-indigo-300 dark:border dark:border-indigo-500/20"
                : "text-slate-500 hover:text-slate-900 dark:text-white/40 dark:hover:text-white/70"
            }`}
          >
            <span>✅</span>
            Build ({goodHabits.length})
          </button>
          <button
            onClick={() => setActiveTab("bad")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeTab === "bad"
                ? "bg-white text-rose-700 shadow-sm dark:bg-red-500/15 dark:text-red-300 dark:border dark:border-red-500/20"
                : "text-slate-500 hover:text-slate-900 dark:text-white/40 dark:hover:text-white/70"
            }`}
          >
            <span>🚫</span>
            Break ({badHabits.length})
          </button>
        </div>
      </div>

      {/* Habit list */}
      <div className="px-4 pb-4 space-y-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: activeTab === "good" ? -10 : 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-2"
          >
            {current.map((habit, i) => (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
              >
                <HabitItem habit={habit} isBadHabit={activeTab === "bad"} onUpdate={onUpdate} />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Add habit hint */}
        <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-slate-200 dark:border-white/[0.08] text-slate-400 hover:text-slate-700 dark:text-white/30 dark:hover:text-white/60 hover:border-slate-300 dark:hover:border-white/[0.15] transition-all duration-200 text-xs mt-1">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add {activeTab === "good" ? "habit to build" : "habit to break"}
        </button>
      </div>
    </div>
  );
}
