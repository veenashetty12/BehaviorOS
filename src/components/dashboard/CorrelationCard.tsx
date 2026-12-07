"use client";

import { motion } from "framer-motion";

interface Correlation {
  variableA: string;
  variableB: string;
  correlationValue: number;
  sampleSize: number;
  insight: string;
  strengthLabel: string;
}

interface CorrelationCardProps {
  correlations: Correlation[];
  totalCheckins: number;
  loading?: boolean;
}

const varLabels: Record<string, string> = {
  sleep: "Sleep",
  energy: "Energy",
  mood_score: "Mood",
};

function getStrengthWidth(label: string): string {
  if (label === "strong") return "100%";
  if (label === "moderate") return "60%";
  return "30%";
}

export default function CorrelationCard({ correlations, totalCheckins, loading }: CorrelationCardProps) {
  const MIN_DAYS = 21;
  const daysLeft = Math.max(0, MIN_DAYS - totalCheckins);
  const hasCorrelations = correlations.length > 0;

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-white/[0.02] p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-36 bg-slate-200 dark:bg-white/[0.06] rounded" />
          <div className="h-16 w-full bg-slate-200 dark:bg-white/[0.06] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-slate-200 dark:border-purple-500/15 bg-white dark:bg-purple-500/[0.02] p-5 sm:p-6 shadow-sm dark:shadow-none"
    >
      <h3 className="text-[10px] font-bold text-indigo-600 dark:text-purple-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
        <span>🔗</span> Behavioral Correlations & Insights
      </h3>

      {!hasCorrelations ? (
        /* Progressive unlock UI */
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-purple-500/10 border border-indigo-100 dark:border-purple-500/15 flex items-center justify-center text-xl flex-shrink-0">
              📊
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-white/80">
                <span className="text-indigo-600 dark:text-purple-400 font-bold">{daysLeft}</span> more check-ins to discover statistical correlations
              </p>
              <p className="text-xs text-slate-500 dark:text-white/40 mt-0.5">
                Pearson correlation requires {MIN_DAYS} data points to verify whether sleep, energy, or mood triggers your habits.
              </p>
            </div>
          </div>

          {/* Progress */}
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/[0.06]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((totalCheckins / MIN_DAYS) * 100, 100)}%` }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
            />
          </div>

          {/* Milestones */}
          <div className="flex justify-between text-[11px] font-medium text-slate-400 dark:text-white/30 px-1">
            <span className={totalCheckins >= 1 ? "text-indigo-600 dark:text-purple-400 font-bold" : ""}>Day 1</span>
            <span className={totalCheckins >= 7 ? "text-indigo-600 dark:text-purple-400 font-bold" : ""}>Day 7</span>
            <span className={totalCheckins >= 14 ? "text-indigo-600 dark:text-purple-400 font-bold" : ""}>Day 14</span>
            <span className={totalCheckins >= 21 ? "text-indigo-600 dark:text-purple-400 font-bold" : ""}>Day 21 (Unlocked)</span>
          </div>
        </div>
      ) : (
        /* Correlation results */
        <div className="space-y-3">
          {correlations.slice(0, 3).map((c, i) => {
            const isPositive = c.correlationValue > 0;
            const aLabel = varLabels[c.variableA] || c.variableA;
            const bLabel = c.variableB.startsWith("habit:")
              ? c.variableB.replace("habit:", "")
              : varLabels[c.variableB] || c.variableB;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.04]"
              >
                {/* Variable pair */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-white/70">{aLabel}</span>
                  <span className="text-[11px] text-slate-400 dark:text-white/30">{isPositive ? "⚡ Correlates with" : "↓ Inversely affects"}</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-white/70">{bLabel}</span>
                  <span
                    className={`text-[10px] font-bold ml-auto uppercase px-2 py-0.5 rounded-full ${
                      c.strengthLabel === "strong"
                        ? "bg-indigo-100 dark:bg-purple-500/20 text-indigo-700 dark:text-purple-300"
                        : "bg-slate-200 dark:bg-white/[0.06] text-slate-600 dark:text-white/50"
                    }`}
                  >
                    {c.strengthLabel} ({c.correlationValue.toFixed(2)})
                  </span>
                </div>

                {/* Strength bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.06] mb-2.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: getStrengthWidth(c.strengthLabel) }}
                    transition={{ duration: 0.6, delay: 0.3 + i * 0.1 }}
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                  />
                </div>

                {/* Insight */}
                <p className="text-xs text-slate-600 dark:text-white/60 leading-relaxed font-medium">{c.insight}</p>
                <p className="text-[10px] text-slate-400 dark:text-white/25 mt-1">{c.sampleSize} check-in sessions analyzed</p>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
