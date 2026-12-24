"use client";

import { useState } from "react";
import useSWR from "swr";
import { motion, AnimatePresence } from "framer-motion";

interface RecoveryItem {
  habitId: string;
  habitName: string;
  habitColor: string;
  lastCompleted: string;
  streak: number;
  bestStreak: number;
  daysMissed: number;
  checkedInToday: boolean;
  missedYesterday: boolean;
  message: string;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface ComebackCardProps {
  timezone?: string;
}

export function ComebackCard({ timezone = "UTC" }: ComebackCardProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const { data, isLoading } = useSWR<{ data: { recoveryItems: RecoveryItem[]; hasBreaks: boolean } }>(
    `/api/analytics/streak-recovery?tz=${encodeURIComponent(timezone)}`,
    fetcher,
    { revalidateOnFocus: false, dedupingInterval: 60_000, keepPreviousData: true }
  );

  const items = (data?.data?.recoveryItems ?? []).filter((item) => !dismissed.has(item.habitId));

  if (isLoading || items.length === 0) return null;

  return (
    <div className="rounded-3xl border border-amber-200 dark:border-amber-500/25 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/40 dark:from-amber-500/[0.08] dark:via-[#121422] dark:to-orange-500/[0.04] p-5 sm:p-6 shadow-sm dark:shadow-none">
      <div className="flex items-center gap-2.5 mb-4">
        <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-base">
          🔥
        </div>
        <div>
          <h3 className="text-sm font-bold text-amber-700 dark:text-amber-400">Streak Recovery</h3>
          <p className="text-[11px] text-slate-500 dark:text-[#94a3b8]">
            {items.length} habit{items.length !== 1 ? "s" : ""} ready for a comeback
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {items.map((item) => (
            <RecoveryRow
              key={item.habitId}
              item={item}
              onDismiss={() => setDismissed((prev) => new Set([...prev, item.habitId]))}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function RecoveryRow({ item, onDismiss }: { item: RecoveryItem; onDismiss: () => void }) {
  const urgency = item.daysMissed === 1 ? "high" : item.daysMissed <= 3 ? "medium" : "low";

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0, marginTop: 0, padding: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#1a1d33]/80 p-4 flex items-start gap-3 shadow-xs dark:shadow-none"
    >
      <div
        className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ring-4 ring-black/5 dark:ring-white/5"
        style={{ backgroundColor: item.habitColor }}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.habitName}</span>
          <UrgencyBadge urgency={urgency} daysMissed={item.daysMissed} />
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{item.message}</p>

        {item.streak > 0 && (
          <div className="flex items-center gap-4 mt-2.5">
            <Stat label="Previous streak" value={`${item.streak}d`} />
            <Stat label="Best streak" value={`${item.bestStreak}d`} dimmed />
          </div>
        )}
      </div>

      <button
        onClick={onDismiss}
        className="text-slate-400 hover:text-slate-700 dark:text-white/30 dark:hover:text-white/70 transition-colors flex-shrink-0 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06]"
        aria-label={`Dismiss recovery notice for ${item.habitName}`}
      >
        ✕
      </button>
    </motion.div>
  );
}

function UrgencyBadge({ urgency, daysMissed }: { urgency: "high" | "medium" | "low"; daysMissed: number }) {
  const config = {
    high: {
      bg: "bg-rose-500/15 border border-rose-500/25",
      text: "text-rose-600 dark:text-rose-400",
      label: `${daysMissed}d missed`,
    },
    medium: {
      bg: "bg-amber-500/15 border border-amber-500/25",
      text: "text-amber-700 dark:text-amber-400",
      label: `${daysMissed}d missed`,
    },
    low: {
      bg: "bg-slate-200/80 dark:bg-white/10",
      text: "text-slate-600 dark:text-slate-300",
      label: `${daysMissed}d ago`,
    },
  }[urgency];

  return (
    <span className={`inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}

function Stat({ label, value, dimmed = false }: { label: string; value: string; dimmed?: boolean }) {
  return (
    <span className="text-[11px] text-slate-500 dark:text-slate-400">
      {label}:{" "}
      <span className={dimmed ? "text-slate-400 dark:text-slate-500" : "text-slate-800 dark:text-white font-semibold"}>
        {value}
      </span>
    </span>
  );
}
