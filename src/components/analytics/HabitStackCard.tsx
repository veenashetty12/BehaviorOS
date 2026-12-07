"use client";

import useSWR from "swr";
import { motion } from "framer-motion";

interface HabitStack {
  habitA: { id: string; name: string; color: string; emoji: string | null };
  habitB: { id: string; name: string; color: string; emoji: string | null };
  coOccurrence: number;
  coOccurrenceRate: number;
  lift: number;
  strength: "strong" | "moderate" | "emerging";
  suggestion: string;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const STRENGTH_CONFIG = {
  strong: {
    label: "Strong Stack",
    color: "text-emerald-700 dark:text-emerald-400",
    bg: "bg-emerald-50/70 dark:bg-emerald-500/[0.08] border-emerald-200 dark:border-emerald-500/25",
  },
  moderate: {
    label: "Good Stack",
    color: "text-indigo-700 dark:text-indigo-400",
    bg: "bg-indigo-50/70 dark:bg-indigo-500/[0.08] border-indigo-200 dark:border-indigo-500/25",
  },
  emerging: {
    label: "Emerging",
    color: "text-slate-600 dark:text-slate-300",
    bg: "bg-slate-50 dark:bg-[#1a1d33] border-slate-200 dark:border-white/[0.08]",
  },
};

interface HabitStackCardProps {
  timezone?: string;
}

export function HabitStackCard({ timezone = "UTC" }: HabitStackCardProps) {
  const { data, isLoading } = useSWR<{
    data: { stacks: HabitStack[]; message?: string; totalDaysAnalyzed?: number };
  }>(`/api/analytics/habit-stacks?tz=${timezone}`, fetcher, { revalidateOnFocus: false });

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 animate-pulse shadow-sm dark:shadow-none">
        <div className="h-5 w-36 rounded-lg bg-slate-200 dark:bg-white/[0.06] mb-4" />
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-16 rounded-2xl bg-slate-100 dark:bg-white/[0.04]" />
          ))}
        </div>
      </div>
    );
  }

  const stacks = data?.data?.stacks ?? [];
  const message = data?.data?.message;
  const totalDays = data?.data?.totalDaysAnalyzed;

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>🔗</span> Habit Stacks
          </h3>
          {totalDays && (
            <p className="text-xs text-slate-500 dark:text-[#94a3b8] mt-0.5">{totalDays} days analyzed</p>
          )}
        </div>
        <a
          href="https://jamesclear.com/habit-stacking"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors"
        >
          What is stacking? ↗
        </a>
      </div>

      {stacks.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-[#94a3b8] text-center py-4">
          {message ?? "No stacks found yet."}
        </p>
      ) : (
        <div className="space-y-3">
          {stacks.map((stack, i) => (
            <StackRow key={i} stack={stack} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function StackRow({ stack, index }: { stack: HabitStack; index: number }) {
  const config = STRENGTH_CONFIG[stack.strength];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className={`rounded-2xl border p-4 ${config.bg}`}
    >
      <div className="flex items-center gap-2 flex-wrap mb-2">
        <HabitChip habit={stack.habitA} />
        <span className="text-slate-400 dark:text-white/40 text-sm font-bold">+</span>
        <HabitChip habit={stack.habitB} />
        <div className="ml-auto flex items-center gap-2">
          <span className={`text-[10px] font-bold uppercase tracking-wider ${config.color}`}>{config.label}</span>
          <span className="text-xs font-black text-slate-800 dark:text-white">{stack.coOccurrenceRate}%</span>
        </div>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{stack.suggestion}</p>

      <div className="flex items-center gap-2 mt-2.5">
        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Lift: {stack.lift}×</span>
        <div className="flex-1 h-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
            style={{ width: `${Math.min(100, (stack.lift / 4) * 100)}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
}

function HabitChip({ habit }: { habit: { name: string; color: string; emoji: string | null } }) {
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full text-slate-800 dark:text-white border"
      style={{ backgroundColor: `${habit.color}18`, borderColor: `${habit.color}40` }}
    >
      {habit.emoji && <span>{habit.emoji}</span>}
      <span className="truncate max-w-[110px]">{habit.name}</span>
    </span>
  );
}
