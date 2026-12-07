"use client";

import Link from "next/link";

interface InsightCardProps {
  daysLogged: number;
  insight: string;
  label: string;
  description: string;
}

const MIN_DAYS = 21;

export default function InsightCard({ daysLogged, insight, label, description }: InsightCardProps) {
  if (daysLogged < MIN_DAYS) {
    const remaining = MIN_DAYS - daysLogged;
    const progress = (daysLogged / MIN_DAYS) * 100;

    return (
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#121422] p-5 shadow-sm dark:shadow-none">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center text-base">
            🧠
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white/80">Correlation Engine</p>
            <p className="text-xs text-slate-500 dark:text-white/40">{daysLogged} of {MIN_DAYS} days logged</p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.06] mb-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 dark:text-white/40">
          Keep logging — insights appear in <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{remaining} more days</span>
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-500/[0.05] p-5 shadow-sm dark:shadow-none">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/25 flex items-center justify-center text-base flex-shrink-0">
            🧠
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white/90">Top Correlation Found</p>
            <span className="text-[10px] text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-full px-2 py-0.5 font-semibold">
              {label}
            </span>
          </div>
        </div>
        <Link href="/analytics" className="text-xs text-indigo-600 dark:text-indigo-400/60 hover:text-indigo-700 dark:hover:text-indigo-400 font-medium transition-colors flex-shrink-0 mt-1">
          View all →
        </Link>
      </div>
      <p className="text-base font-bold text-slate-900 dark:text-white mb-1.5">{insight}</p>
      <p className="text-xs text-slate-600 dark:text-white/60 leading-relaxed">{description}</p>
    </div>
  );
}
