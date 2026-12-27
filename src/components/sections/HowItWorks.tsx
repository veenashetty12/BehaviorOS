"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const steps = [
  {
    num: "01",
    title: "Log your day in 60 seconds",
    desc: "Rate mood, energy, and sleep hours, then check off up to 5 habits. Built to take less than a minute every evening.",
    detail: "Sleep (h) · Energy (1–10) · Mood · Habit logs",
    accent: "from-indigo-500/15 to-transparent border-indigo-500/25",
    badge: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
    dot: "bg-indigo-500",
  },
  {
    num: "02",
    title: "Statistical engine finds hidden links",
    desc: "BehaviorOS runs Pearson r + Student-t significance tests across your logs, sleep, mood, time of day, and habit stacks.",
    detail: "Pearson r · p < 0.05 · Habit Stacking · Time-of-day",
    accent: "from-violet-500/15 to-transparent border-violet-500/25",
    badge: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
    dot: "bg-violet-500",
  },
  {
    num: "03",
    title: "Predict failure & recover fast",
    desc: "See tomorrow's 4-factor failure risk before the day starts, recover broken streaks with Comeback mode, and review Sunday weekly digests.",
    detail: "4-Factor Risk · Comeback Mode · Sunday Digest",
    accent: "from-emerald-500/15 to-transparent border-emerald-500/25",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.8", "end 0.6"],
  });

  const lineScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      ref={sectionRef}
      id="how"
      className="px-6 py-28 border-t border-slate-200 dark:border-white/5 relative overflow-hidden"
    >
      <div className="max-w-5xl mx-auto">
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
            Three steps from tracking{" "}
            <span className="text-slate-400 dark:text-white/40">to behavioral clarity</span>
          </motion.h2>
        </div>

        {/* Scrolltide-style scroll-linked horizontal connector on desktop */}
        <div className="hidden md:block relative h-1 mb-8 mx-16 rounded-full bg-slate-200 dark:bg-white/[0.06] overflow-hidden">
          <motion.div
            style={{ scaleX: lineScaleX, transformOrigin: "left" }}
            className="h-full w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 rounded-full"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: i * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className={`group relative rounded-3xl border bg-gradient-to-b ${step.accent} bg-white dark:bg-[#121422] p-7 transition-all duration-300 shadow-sm hover:shadow-xl dark:shadow-none`}
            >
              <div className="flex items-center justify-between mb-5">
                <span className={`inline-flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full ${step.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${step.dot}`} />
                  Step {step.num}
                </span>
                <span className="text-3xl font-black text-slate-200 dark:text-white/[0.07] tabular-nums group-hover:text-indigo-500/25 transition-colors">
                  {step.num}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">
                {step.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-white/55 leading-relaxed mb-5">
                {step.desc}
              </p>

              <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.06] text-[11px] font-mono text-slate-500 dark:text-white/40">
                {step.detail}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
