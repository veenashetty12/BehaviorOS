"use client";

import { motion } from "framer-motion";
import Icon3D, { type Icon3DVariant } from "@/components/ui/Icon3D";

const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
      </svg>
    ),
    title: "Correlation Engine",
    desc: "Discovers which habits influence each other. Backed by Pearson correlation with confidence scoring.",
    tag: "Pro",
    span: "col-span-1",
    accent: "from-indigo-500/12 to-violet-500/6",
    border: "hover:border-indigo-500/40",
    glow: "rgba(99,102,241,0.15)",
    iconColor: "text-indigo-400",
    liveEl: null,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
      </svg>
    ),
    title: "Weekly Intelligence Reports",
    desc: "Every Sunday, our behavioral engine analyzes your week and generates an actionable insight report with your #1 priority fix.",
    tag: "Pro",
    span: "col-span-1",
    accent: "from-violet-500/12 to-purple-500/6",
    border: "hover:border-violet-500/40",
    glow: "rgba(124,58,237,0.15)",
    iconColor: "text-violet-400",
    liveEl: null,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
    title: "Daily Check-in",
    desc: "Log mood, energy, and sleep in under 60 seconds. The foundation that powers all behavioral intelligence.",
    tag: "Free",
    span: "col-span-1 md:col-span-2",
    accent: "from-emerald-500/10 to-teal-500/6",
    border: "hover:border-emerald-500/30",
    glow: "rgba(16,185,129,0.12)",
    iconColor: "text-emerald-400",
    liveEl: "active",
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
      </svg>
    ),
    title: "Prediction Engine",
    desc: "See tomorrow's habit failure risk before the day starts. Color-coded alerts with root cause explanation.",
    tag: "Pro",
    span: "col-span-1 md:col-span-2",
    accent: "from-amber-500/10 to-orange-500/6",
    border: "hover:border-amber-500/30",
    glow: "rgba(245,158,11,0.12)",
    iconColor: "text-amber-400",
    liveEl: null,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
      </svg>
    ),
    title: "Failure Analysis",
    desc: "Root cause breakdown of every missed habit — by time of day, day of week, mood, and energy level.",
    tag: "Pro",
    span: "col-span-1",
    accent: "from-rose-500/10 to-pink-500/6",
    border: "hover:border-rose-500/30",
    glow: "rgba(244,63,94,0.12)",
    iconColor: "text-rose-400",
    liveEl: null,
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-7.5-6.75h.008v.008H8.25v-.008zm0 2.25h.008v.008H8.25V13.5zm0 2.25h.008v.008H8.25v-.008zm0 2.25h.008v.008H8.25V18zm2.498-6.75h.007v.008h-.007v-.008zm0 2.25h.007v.008h-.007V13.5zm0 2.25h.007v.008h-.007v-.008zm0 2.25h.007v.008h-.007V18zm2.504-6.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V13.5zm0 2.25h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V18zm2.498-6.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V13.5zM8.25 6h7.5v2.25h-7.5V6zM12 2.25c-1.892 0-3.758.11-5.593.322C5.307 2.7 4.5 3.638 4.5 4.757V19.5a2.25 2.25 0 002.25 2.25h10.5a2.25 2.25 0 002.25-2.25V4.757c0-1.119-.707-2.057-1.907-2.185A48.507 48.507 0 0012 2.25z" />
      </svg>
    ),
    title: "Goal Tracking",
    desc: "Link habits to long-term goals. Measure real outcome progress, not just daily streaks.",
    tag: "Pro",
    span: "col-span-1",
    accent: "from-sky-500/10 to-blue-500/6",
    border: "hover:border-sky-500/30",
    glow: "rgba(14,165,233,0.12)",
    iconColor: "text-sky-400",
    liveEl: null,
  },
];

export default function BentoGrid() {
  return (
    <section id="features" className="px-6 py-28 border-t border-slate-200 dark:border-white/5">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold mb-3"
          >
            Platform capabilities
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Built for people who want answers,{" "}
            <span className="text-slate-400 dark:text-white/40">not just streaks</span>
          </motion.h2>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className={`group relative rounded-3xl border border-slate-200 dark:border-white/[0.08] ${f.border} bg-white dark:bg-[#121422] p-6 sm:p-7 transition-all duration-300 cursor-default ${f.span} card-shine overflow-hidden shadow-sm hover:shadow-xl dark:shadow-none`}
            >
              {/* Subtle ambient accent tint */}
              <div className={`absolute inset-0 bg-gradient-to-br ${f.accent} opacity-30 pointer-events-none`} />

              {/* Hover glow */}
              <div
                className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: `radial-gradient(circle at 30% 0%, ${f.glow} 0%, transparent 60%)` }}
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-5">
                  {/* 3D Icon box */}
                  <Icon3D
                    variant={
                      (f.iconColor.includes("indigo")
                        ? "indigo"
                        : f.iconColor.includes("violet")
                        ? "violet"
                        : f.iconColor.includes("emerald")
                        ? "emerald"
                        : f.iconColor.includes("amber")
                        ? "amber"
                        : f.iconColor.includes("rose")
                        ? "rose"
                        : "sky") as Icon3DVariant
                    }
                    size="md"
                  >
                    {f.icon}
                  </Icon3D>

                  <div className="flex items-center gap-2">
                    {/* Live indicator for free card */}
                    {f.liveEl === "active" && (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                        </span>
                        Live
                      </span>
                    )}
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                        f.tag === "Pro"
                          ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25"
                      }`}
                    >
                      {f.tag}
                    </span>
                  </div>
                </div>

                <h3 className="font-bold text-base mb-2 text-slate-900 dark:text-white transition-colors duration-200">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-white/50 leading-relaxed transition-colors duration-200">
                  {f.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
