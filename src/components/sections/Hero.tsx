"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";

const sentence = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.15 },
  },
};

const wordAnim = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const miniHeatmap = [
  1, 2, 3, 2, 4, 4, 3, 2, 3, 4, 4, 3,
  3, 4, 4, 3, 2, 4, 4, 4, 3, 2, 3, 4,
];

const heatColors = [
  "bg-slate-200/70 dark:bg-white/[0.06]",
  "bg-indigo-200 dark:bg-indigo-500/25",
  "bg-indigo-400 dark:bg-indigo-500/50",
  "bg-indigo-500 dark:bg-indigo-400/75",
  "bg-violet-600 dark:bg-indigo-400",
];

const signalBars = [
  { label: "Sleep ≥ 7.5h", pct: 86, color: "from-emerald-500 to-teal-400" },
  { label: "Morning Window", pct: 79, color: "from-indigo-500 to-violet-500" },
  { label: "Exercise Stack", pct: 82, color: "from-amber-400 to-orange-500" },
];

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Scrolltide-style multi-layer scroll transforms
  const textY = useTransform(scrollYProgress, [0, 0.55], [0, -48]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0.15]);
  const deckY = useTransform(scrollYProgress, [0, 0.6], [0, -72]);
  const deckScale = useTransform(scrollYProgress, [0, 0.6], [1, 0.94]);
  const leftCardX = useTransform(scrollYProgress, [0, 0.5], [0, -28]);
  const rightCardX = useTransform(scrollYProgress, [0, 0.5], [0, 28]);
  const orbScale = useTransform(scrollYProgress, [0, 0.8], [1, 1.18]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-24 pb-20"
    >
      {/* Scroll-reactive ambient gradients & subtle grid */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          style={{ scale: orbScale }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] rounded-full animate-orb-drift"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(99,102,241,0.16) 0%, rgba(124,58,237,0.08) 42%, transparent 72%)",
            }}
          />
        </motion.div>
        <div
          className="absolute top-1/2 left-1/4 w-[420px] h-[420px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)",
            animation: "orb-drift 16s ease-in-out infinite reverse",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(99,102,241,1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)
            `,
            backgroundSize: "72px 72px",
          }}
        />
      </div>

      {/* Animated SVG Signal Arcs behind the hero */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 500"
        className="absolute top-16 left-1/2 -translate-x-1/2 w-[1100px] max-w-none h-[460px] pointer-events-none opacity-35 dark:opacity-25"
        fill="none"
      >
        <defs>
          <linearGradient id="heroArc1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
            <stop offset="50%" stopColor="#6366f1" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="heroArc2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
            <stop offset="50%" stopColor="#10b981" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d="M 80 340 Q 600 40 1120 340"
          stroke="url(#heroArc1)"
          strokeWidth="1.5"
          strokeDasharray="8 8"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
        />
        <motion.path
          d="M 150 390 Q 600 120 1050 390"
          stroke="url(#heroArc2)"
          strokeWidth="1.2"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2.1, delay: 0.25, ease: "easeOut" }}
        />
      </svg>

      {/* Main Hero Copy */}
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative z-10 text-center px-6 max-w-4xl mx-auto pt-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 mb-7 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-700 dark:text-indigo-300 text-xs font-medium glow-ring backdrop-blur-md"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          100% Free Forever · Statistical Behavior Engine
        </motion.div>

        <motion.h1
          variants={sentence}
          initial="hidden"
          animate="visible"
          className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.04] mb-6 text-slate-900 dark:text-white"
        >
          <motion.span variants={wordAnim}>Understand </motion.span>
          <motion.span variants={wordAnim} className="text-shimmer">
            why{" "}
          </motion.span>
          <motion.span variants={wordAnim}>you succeed.</motion.span>
          <br />
          <motion.span variants={wordAnim} className="text-slate-500 dark:text-white/50">
            Predict when you won&apos;t.
          </motion.span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5 }}
          className="text-base md:text-lg text-slate-600 dark:text-white/55 max-w-2xl mx-auto mb-9 leading-relaxed"
        >
          BehaviorOS correlates your sleep, energy, mood, and habit stacks using Pearson{" "}
          <span className="font-semibold text-slate-800 dark:text-white/80">r</span> + Student-
          <span className="font-semibold text-slate-800 dark:text-white/80">t</span> testing — then warns you before streaks break.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.45 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5"
        >
          <Link
            href="/sign-up"
            id="hero-primary-cta"
            className="btn-shimmer group w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-bold text-sm sm:text-base transition-all duration-300 shadow-xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5"
          >
            Start for free →
          </Link>
          <Link
            href="/demo"
            id="hero-demo-cta"
            className="group w-full sm:w-auto px-7 py-3.5 bg-white/85 hover:bg-white text-slate-800 border border-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:text-white dark:border-white/15 rounded-xl font-semibold text-sm sm:text-base transition-all duration-300 hover:-translate-y-0.5 backdrop-blur-md"
          >
            Explore 120-day demo
          </Link>
          <a
            href="#demo"
            id="hero-secondary-cta"
            className="group w-full sm:w-auto px-6 py-3.5 text-slate-600 hover:text-slate-900 dark:text-white/65 dark:hover:text-white font-semibold text-sm sm:text-base transition-colors"
          >
            Risk simulator ↓
          </a>
        </motion.div>
      </motion.div>

      {/* Scrolltide-inspired Animated Telemetry Deck (2D, scroll-linked) */}
      <motion.div
        style={{ y: deckY, scale: deckScale }}
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-5xl mx-auto px-6 mt-12"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {/* Card 1: Correlation Signal */}
          <motion.div
            style={{ x: leftCardX }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/85 dark:bg-[#111322]/85 backdrop-blur-xl p-5 shadow-xl shadow-slate-900/5 dark:shadow-black/40"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Correlation Engine
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                p &lt; 0.01
              </span>
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              Sleep → Deep Work
            </div>
            <p className="text-xs text-slate-500 dark:text-white/45 mb-4">
              Pearson r = +0.78 across 120 check-ins
            </p>
            <div className="space-y-2.5">
              {signalBars.map((bar, idx) => (
                <div key={bar.label}>
                  <div className="flex justify-between text-[11px] font-medium text-slate-600 dark:text-white/65 mb-1">
                    <span>{bar.label}</span>
                    <span className="tabular-nums font-bold">{bar.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${bar.pct}%` }}
                      transition={{ duration: 0.9, delay: 1.05 + idx * 0.12, ease: "easeOut" }}
                      className={`h-full rounded-full bg-gradient-to-r ${bar.color}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 2: Live Prediction & Heatmap */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-indigo-500/30 dark:border-indigo-500/30 bg-white/90 dark:bg-[#13162a]/90 backdrop-blur-xl p-5 shadow-2xl shadow-indigo-950/10 dark:shadow-black/50 relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent"
            />
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-white/45">
                365-Day Consistency
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Engine
              </span>
            </div>

            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-3xl font-black tabular-nums text-slate-900 dark:text-white">
                84%
              </span>
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                ↑ 18% vs Month 1
              </span>
            </div>

            {/* Staggered Mini Heatmap */}
            <div
              className="gap-1.5 mb-4"
              style={{ display: "grid", gridTemplateColumns: "repeat(12, minmax(0, 1fr))" }}
            >
              {miniHeatmap.map((level, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.95 + idx * 0.015, duration: 0.3 }}
                  className={`aspect-square rounded-[3px] ${heatColors[level]}`}
                />
              ))}
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-white/45 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.06]">
              <span>4-Factor Risk</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                Low (18%) · 7.8h sleep
              </span>
            </div>
          </motion.div>

          {/* Card 3: Habit Stacking & Comeback */}
          <motion.div
            style={{ x: rightCardX }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/85 dark:bg-[#111322]/85 backdrop-blur-xl p-5 shadow-xl shadow-slate-900/5 dark:shadow-black/40"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                Habit Stacking &amp; Recovery
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-500/20">
                Active
              </span>
            </div>
            <div className="space-y-2.5">
              <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-white">
                  <span>Morning Run → Deep Coding</span>
                  <span className="text-emerald-600 dark:text-emerald-400">+29% lift</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-white/45 mt-1">
                  89% co-occurrence when completed before 10 AM
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-white">
                  <span>Comeback Recovery Mode</span>
                  <span className="text-amber-600 dark:text-amber-400">Active</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-white/45 mt-1">
                  Detects missed streaks &amp; guides your 3-day rebound
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3 }}
        className="mt-10 flex flex-col items-center gap-2"
      >
        <span className="text-[11px] text-slate-400 dark:text-white/30 tracking-widest uppercase font-semibold">
          Scroll to explore
        </span>
        <div className="relative w-px h-8 bg-gradient-to-b from-indigo-500/60 to-transparent">
          <div className="absolute top-0 w-px h-3.5 bg-indigo-500 animate-bounce" />
        </div>
      </motion.div>
    </section>
  );
}
