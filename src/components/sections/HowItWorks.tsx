"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const steps = [
  {
    number: "01",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
      </svg>
    ),
    title: "60-Second Daily Check-in",
    desc: "Log your sleep, energy, and mood in under a minute. No journaling, no fluff — just the 3 signals that predict everything.",
    accent: "from-indigo-500 to-violet-500",
    glow: "rgba(99,102,241,0.3)",
    tag: "Every morning",
  },
  {
    number: "02",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15M14.25 3.104c.251.023.501.05.75.082M19.8 15l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.607L5 14.5m14.8.5l-1.155 2.248A1.5 1.5 0 0117.31 18H6.69a1.5 1.5 0 01-1.335-.752L4.2 15M12 12a3 3 0 100-6 3 3 0 000 6z" />
      </svg>
    ),
    title: "BehaviorOS Detects Patterns",
    desc: "Our Correlation Engine runs Pearson analysis across all your data — finding which habits fuel each other and which ones kill your momentum.",
    accent: "from-violet-500 to-purple-500",
    glow: "rgba(124,58,237,0.3)",
    tag: "Runs in background",
  },
  {
    number: "03",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
    title: "Predictions + AI Coaching",
    desc: "Wake up knowing your habit risk score before the day starts. GPT-4 delivers a weekly coaching report with your #1 next action.",
    accent: "from-purple-500 to-pink-500",
    glow: "rgba(168,85,247,0.3)",
    tag: "Every Sunday + daily",
  },
];

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="how" className="px-6 py-28 border-t border-slate-200 dark:border-white/5 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)" }}
      />

      <div className="max-w-5xl mx-auto" ref={ref}>
        {/* Header */}
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold mb-3"
          >
            How it works
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            From raw data to{" "}
            <span className="text-shimmer">actionable intelligence</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-600 dark:text-white/40 text-sm mt-3 max-w-xl mx-auto"
          >
            Three simple steps. Zero guesswork. One platform that understands your behavioral levers.
          </motion.p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connecting line (desktop) */}
          <div className="hidden md:block absolute top-12 left-0 right-0 h-px mx-24">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
              className="h-full origin-left"
              style={{
                background: "linear-gradient(to right, #6366f1, #7c3aed, #a855f7)",
                opacity: 0.3,
              }}
            />
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative group"
              >
                {/* Step card */}
                <div className="relative rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 sm:p-7 h-full transition-all duration-300 hover:border-slate-300 dark:hover:border-white/20 card-shine overflow-hidden shadow-sm dark:shadow-none">
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle at 50% 0%, ${step.glow} 0%, transparent 60%)`,
                    }}
                  />

                  {/* Step number */}
                  <span className="absolute top-4 right-4 text-4xl font-black text-slate-200 dark:text-white/10 select-none">
                    {step.number}
                  </span>

                  {/* Icon */}
                  <div
                    className="relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
                    style={{
                      background: `linear-gradient(135deg, ${step.glow} 0%, transparent 100%)`,
                      border: "1px solid rgba(99,102,241,0.2)",
                    }}
                  >
                    <div className={`bg-gradient-to-br ${step.accent} bg-clip-text text-transparent`}>
                      {step.icon}
                    </div>
                  </div>

                  {/* Tag */}
                  <span className="relative z-10 inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-white/50 uppercase tracking-widest mb-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse" />
                    {step.tag}
                  </span>

                  {/* Content */}
                  <h3 className="relative z-10 text-base font-bold text-slate-900 dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="relative z-10 text-sm text-slate-600 dark:text-[#94a3b8] leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                {/* Step circle indicator (desktop connector) */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={inView ? { scale: 1 } : { scale: 0 }}
                  transition={{ delay: i * 0.2 + 0.3, type: "spring", stiffness: 200 }}
                  className="hidden md:flex absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full items-center justify-center z-10 border border-slate-300 dark:border-white/15 bg-white dark:bg-[#090a12] text-xs font-bold text-indigo-600 dark:text-indigo-400 shadow-sm"
                  style={{ boxShadow: `0 0 12px ${step.glow}` }}
                >
                  {i + 1}
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
