"use client";

import { motion } from "framer-motion";

const caseStudies = [
  {
    title: "The Sunday Sleep-Debt Trap",
    category: "Correlation Analysis",
    metric: "-64% Success",
    insight:
      "When sleep drops below 5.5 hours on weekends, Monday morning workout completion drops by 64%, creating a psychological failure cascade that derails the entire week.",
    solution: "Failure Analysis surfaces this pattern and shifts morning workouts to low-friction routines on high-debt days.",
    tag: "Sleep vs Routine",
  },
  {
    title: "The Midday Energy Threshold",
    category: "Biometric Heuristics",
    metric: "3× Failure Spike",
    insight:
      "Habits requiring high cognitive load (e.g., Coding, Studying) experience a 3× failure surge when logged with an energy score ≤ 4/10 after 7:00 PM.",
    solution: "The 4-factor Prediction Engine flags high-risk evening tasks in advance, recommending rescheduling before 11:00 AM.",
    tag: "Energy Optimization",
  },
  {
    title: "Day-of-Week Fragility",
    category: "Failure Detector",
    metric: "Thursday Peak",
    insight:
      "New habits show strong consistency Monday through Wednesday, but experience a 72% decay spike on Thursdays and Fridays due to decision fatigue.",
    solution: "Automated Weekly Reports identify your individual collapse day, prompting proactive reminder locks.",
    tag: "Fatigue Patterns",
  },
];

export default function Testimonials() {
  return (
    <section id="insights" className="px-6 py-28 border-t border-slate-200 dark:border-white/5 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 70%)" }}
      />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold mb-3"
          >
            Empirical behavioral research
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            The hidden failure patterns BehaviorOS exposes
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-600 dark:text-white/40 text-sm mt-3 max-w-xl mx-auto"
          >
            Most people blame poor willpower when they miss habits. Our analytics engines isolate the real underlying root causes.
          </motion.p>
        </div>

        {/* Case Studies Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {caseStudies.map((study, i) => (
            <motion.div
              key={study.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 sm:p-7 hover:border-indigo-400 dark:hover:border-indigo-500/40 transition-all flex flex-col justify-between shadow-sm dark:shadow-none"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 px-2.5 py-0.5 rounded-full">
                    {study.category}
                  </span>
                  <span className="text-xs font-black text-rose-500 dark:text-rose-400">
                    {study.metric}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">{study.title}</h3>
                <p className="text-xs text-slate-600 dark:text-white/50 leading-relaxed mb-4">{study.insight}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold leading-relaxed">
                  ✓ <span className="font-bold">Intervention:</span> {study.solution}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
