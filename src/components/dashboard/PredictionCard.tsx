"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getRiskConfig } from "@/lib/risk";

interface Prediction {
  habitId: string;
  habitName: string;
  habitIcon: string;
  riskScore: number;
  riskLevel: string;
  riskFactors: { factor: string; impact: number }[];
  recommendation: string | null;
}

interface PredictionCardProps {
  predictions: Prediction[];
  loading?: boolean;
}

export default function PredictionCard({ predictions, loading }: PredictionCardProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  // Only show habits with meaningful risk
  const atRisk = predictions.filter((p) => p.riskScore >= 30);

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-white/[0.02] p-5">
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-32 bg-slate-200 dark:bg-white/[0.06] rounded" />
          <div className="h-12 w-full bg-slate-200 dark:bg-white/[0.06] rounded-xl" />
          <div className="h-12 w-full bg-slate-200 dark:bg-white/[0.06] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
    >
      <h3 className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
        <span>⚡</span> Predictive Risk Alerts
      </h3>

      {atRisk.length === 0 ? (
        <div className="flex items-center gap-3 py-2">
          <span className="text-xl">🛡️</span>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white/90">All routines in safe range today</p>
            <p className="text-xs text-slate-500 dark:text-[#94a3b8]">No elevated risk factors detected based on your latest check-in</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {atRisk.map((pred) => {
            const risk = getRiskConfig(pred.riskScore);
            const isExpanded = expanded === pred.habitId;

            return (
              <div key={pred.habitId} className="rounded-2xl border border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-[#1a1d33] overflow-hidden">
                <button
                  onClick={() => setExpanded(isExpanded ? null : pred.habitId)}
                  className="w-full flex items-center gap-3 p-3.5 hover:bg-slate-100/70 dark:hover:bg-[#232742] transition-colors min-h-[48px]"
                >
                  <span className="text-xl flex-shrink-0">{pred.habitIcon}</span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-white/90 text-left flex-1 truncate">
                    {pred.habitName}
                  </span>
                  {/* Risk bar */}
                  <div className="w-16 sm:w-24 h-2 rounded-full bg-slate-200 dark:bg-white/[0.1] flex-shrink-0">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pred.riskScore}%` }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      className="h-full rounded-full"
                      style={{ background: risk.color }}
                    />
                  </div>
                  <span className="text-xs font-black w-9 text-right flex-shrink-0" style={{ color: risk.color }}>
                    {pred.riskScore}%
                  </span>
                  <motion.span
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    className="text-slate-400 dark:text-white/40 text-xs flex-shrink-0 ml-1"
                  >
                    ▼
                  </motion.span>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-1 pl-12 space-y-2 border-t border-slate-100 dark:border-white/[0.06]">
                        {pred.riskFactors.map((f, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-white/30 flex-shrink-0" />
                            <span className="text-xs text-slate-600 dark:text-[#94a3b8]">{f.factor}</span>
                            <span className="text-[10px] font-bold text-rose-500 ml-auto">+{f.impact}%</span>
                          </div>
                        ))}
                        {pred.recommendation && (
                          <div className="mt-2.5 p-3 rounded-xl bg-indigo-50 dark:bg-[#121422] border border-indigo-100 dark:border-indigo-500/20">
                            <p className="text-xs font-medium text-indigo-950 dark:text-indigo-200 leading-relaxed">
                              💡 <span className="font-bold">Intervention:</span> {pred.recommendation}
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
