"use client";

import useSWR from "swr";
import { motion } from "framer-motion";

interface BucketStat {
  bucket: "morning" | "afternoon" | "evening" | "night";
  label: string;
  emoji: string;
  total: number;
  completed: number;
  rate: number;
}

interface TimeOfDayData {
  buckets: BucketStat[];
  bestWindow: BucketStat | null;
  totalSampled: number;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function TimeOfDayCard() {
  const { data, isLoading } = useSWR<{ data: TimeOfDayData }>(
    "/api/analytics/time-of-day",
    fetcher,
    { revalidateOnFocus: false }
  );

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 animate-pulse shadow-sm dark:shadow-none">
        <div className="h-5 w-44 rounded-lg bg-slate-200 dark:bg-white/[0.06] mb-4" />
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 rounded-xl bg-slate-100 dark:bg-white/[0.04]" />
          ))}
        </div>
      </div>
    );
  }

  const buckets = data?.data?.buckets ?? [];
  const bestWindow = data?.data?.bestWindow;
  const hasData = buckets.some((b) => b.total > 0);

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-xs font-bold text-slate-500 dark:text-[#94a3b8] uppercase tracking-widest flex items-center gap-1.5">
            <span>🕒</span> Time-of-Day Performance
          </h3>
          {bestWindow && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
              Peak window: {bestWindow.emoji} {bestWindow.label} ({bestWindow.rate}% success)
            </p>
          )}
        </div>
      </div>

      {!hasData ? (
        <p className="text-xs text-slate-400 dark:text-[#94a3b8] py-4 text-center">
          Log habits with target times or check-ins to unlock your peak performance window.
        </p>
      ) : (
        <div className="space-y-3">
          {buckets.map((b, i) => (
            <div key={b.bucket} className="flex items-center gap-3">
              <div className="w-40 shrink-0 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-white/80">
                <span>{b.emoji}</span>
                <span className="truncate">{b.label}</span>
              </div>
              <div className="flex-1 h-7 rounded-xl bg-slate-100 dark:bg-[#1a1d33] overflow-hidden relative">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${b.rate}%` }}
                  transition={{ duration: 0.5, delay: 0.08 * i }}
                  className={`h-full rounded-xl ${
                    bestWindow?.bucket === b.bucket
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                      : "bg-gradient-to-r from-indigo-500 to-violet-500"
                  }`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-700 dark:text-white">
                  {b.total > 0 ? `${b.rate}% (${b.completed}/${b.total})` : "No logs"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
