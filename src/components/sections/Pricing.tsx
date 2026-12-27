"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const includedFeatures = [
  "Up to 5 active habits",
  "60-second daily check-in (mood, energy, sleep)",
  "Correlation Engine (Pearson r + Student-t p < 0.05)",
  "4-Factor Tomorrow Failure Risk Prediction",
  "Failure Root-Cause Analysis",
  "365-Day Consistency Heatmap",
  "Habit Stacking Lift & Time-of-Day Insights",
  "Comeback Streak Recovery Mode",
  "Weekly Sunday Behavioral Digest",
  "Goal Tracking & GDPR JSON Export",
];

export default function Pricing() {
  return (
    <section id="pricing" className="px-6 py-28 border-t border-slate-200 dark:border-white/5">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold mb-3"
          >
            Zero-Cost Access
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight mb-3 text-slate-900 dark:text-white"
          >
            Everything active is{" "}
            <span className="text-shimmer">100% free</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-600 dark:text-white/45 text-sm max-w-lg mx-auto"
          >
            Paid Pro billing is intentionally disabled. Every statistical intelligence engine is unlocked on the Free Forever plan.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl border border-indigo-500/35 bg-white dark:bg-[#121422] p-8 md:p-10 shadow-xl shadow-indigo-950/10 dark:shadow-black/40 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent"
          />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-7 border-b border-slate-200 dark:border-white/[0.08]">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-3">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Free Forever · No Card Required
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                BehaviorOS Full Engine
              </h3>
            </div>
            <div className="text-left md:text-right">
              <div className="text-4xl font-black text-slate-900 dark:text-white tabular-nums">
                ₹0 <span className="text-sm font-normal text-slate-400 dark:text-white/40">/ forever</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-white/40 mt-1">
                No subscriptions · No paywalls
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5 py-7">
            {includedFeatures.map((item, i) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, x: -8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, duration: 0.35 }}
                className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-white/75"
              >
                <span className="text-emerald-500 font-bold mt-0.5 shrink-0">✓</span>
                <span>{item}</span>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/sign-up"
              className="btn-shimmer flex-1 text-center py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold transition-all duration-300 shadow-lg shadow-indigo-600/25"
            >
              Start for free →
            </Link>
            <Link
              href="/demo"
              className="flex-1 text-center py-3.5 rounded-xl border border-slate-200 dark:border-white/12 bg-slate-50 hover:bg-slate-100 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] text-slate-800 dark:text-white text-sm font-semibold transition-all duration-200"
            >
              Explore 120-day live demo
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
