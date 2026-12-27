"use client";

import { motion } from "framer-motion";

const features = [
  {
    title: "Correlation Engine",
    desc: "Discovers which sleep thresholds, energy levels, and habits drive each other — backed by Pearson r and Student-t significance (p < 0.05).",
    badge: "Free",
    span: "col-span-1 md:col-span-2",
    accent: "from-indigo-500/12 to-violet-500/5",
    border: "hover:border-indigo-500/40",
    preview: (
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] p-3">
          <div className="text-[11px] text-slate-500 dark:text-white/45">Sleep → Deep Work</div>
          <div className="text-base font-bold text-indigo-600 dark:text-indigo-400 mt-0.5 tabular-nums">
            r = +0.78 <span className="text-[10px] font-normal text-emerald-600 dark:text-emerald-400">p &lt; 0.01</span>
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] p-3">
          <div className="text-[11px] text-slate-500 dark:text-white/45">Energy → Workout</div>
          <div className="text-base font-bold text-violet-600 dark:text-violet-400 mt-0.5 tabular-nums">
            r = +0.71 <span className="text-[10px] font-normal text-emerald-600 dark:text-emerald-400">p &lt; 0.01</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "4-Factor Prediction Engine",
    desc: "Calculates tomorrow's habit failure risk from Sleep, Energy, Mood, and Day-of-Week before the day even begins.",
    badge: "Free",
    span: "col-span-1",
    accent: "from-amber-500/12 to-orange-500/5",
    border: "hover:border-amber-500/40",
    preview: (
      <div className="mt-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] p-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-700 dark:text-white/80">Tomorrow Risk</span>
          <span className="text-emerald-600 dark:text-emerald-400">18% Low</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "82%" }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
          />
        </div>
      </div>
    ),
  },
  {
    title: "Failure Root-Cause Analysis",
    desc: "Breaks down every missed habit by time of day, day of week, mood, and energy level so you fix the real bottleneck.",
    badge: "Free",
    span: "col-span-1",
    accent: "from-rose-500/12 to-pink-500/5",
    border: "hover:border-rose-500/40",
    preview: (
      <div className="mt-4 flex flex-wrap gap-1.5">
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20">
          Sleep &lt; 6h (-42%)
        </span>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
          Late Evening (-28%)
        </span>
      </div>
    ),
  },
  {
    title: "Habit Stacking & Time-of-Day",
    desc: "Measures co-occurrence lift % between paired habits and identifies your highest-converting hour windows.",
    badge: "Free",
    span: "col-span-1",
    accent: "from-emerald-500/12 to-teal-500/5",
    border: "hover:border-emerald-500/40",
    preview: (
      <div className="mt-4 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] p-3 text-xs">
        <div className="flex justify-between font-semibold text-slate-800 dark:text-white">
          <span>Exercise → Coding</span>
          <span className="text-emerald-600 dark:text-emerald-400">+29% lift</span>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-white/45 mt-1">
          Peak window: 7 AM – 10 AM (89%)
        </div>
      </div>
    ),
  },
  {
    title: "365-Day Consistency Heatmap",
    desc: "Track a full year of daily behavior scores, streaks, and completion density in a crisp interactive calendar view.",
    badge: "Free",
    span: "col-span-1",
    accent: "from-sky-500/12 to-indigo-500/5",
    border: "hover:border-sky-500/40",
    preview: (
      <div className="mt-4 grid grid-cols-10 gap-1">
        {[2, 3, 4, 4, 2, 3, 4, 4, 3, 4, 1, 3, 4, 4, 3, 2, 4, 4, 4, 3].map((v, idx) => (
          <div
            key={idx}
            className={`aspect-square rounded-[3px] ${
              v === 4
                ? "bg-indigo-500"
                : v === 3
                ? "bg-indigo-400/70"
                : v === 2
                ? "bg-indigo-300/60 dark:bg-indigo-500/35"
                : "bg-slate-200 dark:bg-white/10"
            }`}
          />
        ))}
      </div>
    ),
  },
  {
    title: "Weekly Behavioral Digest & Comeback Mode",
    desc: "Every Sunday, get a structured weekly breakdown with sleep/energy/mood averages, #1 priority fix, and 3-day streak recovery.",
    badge: "Free",
    span: "col-span-1 md:col-span-2",
    accent: "from-violet-500/12 to-purple-500/5",
    border: "hover:border-violet-500/40",
    preview: (
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
        <span className="px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/20 font-medium">
          Weekly Sunday Digest
        </span>
        <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 font-medium">
          Comeback Streak Recovery
        </span>
        <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-white/60 border border-slate-200 dark:border-white/10 font-medium">
          Goal Linking
        </span>
      </div>
    ),
  },
  {
    title: "60-Second Check-in & GDPR Export",
    desc: "Fast daily mood/energy/sleep logging, PWA support, one-click JSON data export, and instant soft-delete privacy.",
    badge: "Free",
    span: "col-span-1",
    accent: "from-slate-500/10 to-indigo-500/5",
    border: "hover:border-indigo-500/30",
    preview: (
      <div className="mt-4 flex items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-white/55">
        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06]">JSON Export</span>
        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06]">PWA Ready</span>
      </div>
    ),
  },
];

export default function BentoGrid() {
  return (
    <section id="features" className="px-6 py-28 border-t border-slate-200 dark:border-white/5">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold mb-3"
          >
            Implemented &amp; Active Features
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className={`group relative rounded-3xl border border-slate-200 dark:border-white/[0.08] ${f.border} bg-white dark:bg-[#121422] p-6 transition-all duration-300 ${f.span} overflow-hidden shadow-sm hover:shadow-xl dark:shadow-none`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${f.accent} opacity-40 pointer-events-none`} />

              <div className="relative z-10 flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">
                      {f.title}
                    </h3>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25 shrink-0">
                      {f.badge}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-white/55 leading-relaxed">
                    {f.desc}
                  </p>
                </div>

                {f.preview}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
