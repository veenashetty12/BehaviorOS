"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";

const insights: Record<string, string[]> = {
  low: [
    "Reading completion drops 68% when sleep < 5h",
    "Focus score critically low — 2× more likely to fail habits",
    "Recommend: protect sleep above all else today",
  ],
  medium: [
    "Moderate performance expected today",
    "Coding habits succeed 54% of the time at this energy level",
    "Morning habits are 2× more likely to succeed than evening",
  ],
  high: [
    "Peak performance window — your best day for deep work",
    "Correlation: exercise done → 82% coding habit success rate",
    "Recommend: schedule your hardest task before 11 AM",
  ],
};

const moodColors: Record<string, string> = {
  "😊 Happy": "#10b981",
  "😐 Neutral": "#6366f1",
  "😫 Stressed": "#f59e0b",
  "😴 Tired": "#8b5cf6",
};

// Animated counter that counts from 0 to target
function AnimatedScore({ target, color }: { target: number; color: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<number>(0);
  const prevTarget = useRef(target);

  useEffect(() => {
    const start = ref.current;
    const end = target;
    const duration = 400;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (end - start) * ease);
      setDisplay(current);
      if (progress < 1) requestAnimationFrame(animate);
      else ref.current = end;
    };

    requestAnimationFrame(animate);
    prevTarget.current = target;
  }, [target]);

  return (
    <span className="text-4xl font-black tabular-nums" style={{ color }}>
      {display}
    </span>
  );
}

// Particle burst when crossing tier
function ParticleBurst({ trigger }: { trigger: string }) {
  const particles = Array.from({ length: 12 }, (_, i) => ({
    angle: (i / 12) * 360,
    distance: 40 + Math.random() * 30,
    color: trigger === "high" ? "#34d399" : trigger === "medium" ? "#fbbf24" : "#f87171",
  }));

  return (
    <AnimatePresence>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {particles.map((p, i) => (
          <motion.div
            key={`${trigger}-${i}`}
            initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            animate={{
              opacity: 0,
              x: Math.cos((p.angle * Math.PI) / 180) * p.distance,
              y: Math.sin((p.angle * Math.PI) / 180) * p.distance,
              scale: 0,
            }}
            transition={{ duration: 0.7, delay: i * 0.02, ease: "easeOut" }}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: p.color }}
          />
        ))}
      </div>
    </AnimatePresence>
  );
}

export default function Simulator() {
  const [sleep, setSleep] = useState(7);
  const [energy, setEnergy] = useState(6);
  const [mood, setMood] = useState("😐 Neutral");
  const [exercise, setExercise] = useState(false);
  const [prevTier, setPrevTier] = useState<string>("medium");
  const [burstKey, setBurstKey] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  const score = Math.round(
    sleep * 6 +
      energy * 5 +
      (mood === "😊 Happy" ? 20 : mood === "😫 Stressed" ? 0 : mood === "😴 Tired" ? 5 : 10) +
      (exercise ? 15 : 0)
  );

  const clampedScore = Math.min(100, Math.max(0, score));
  const tier = clampedScore < 45 ? "low" : clampedScore < 75 ? "medium" : "high";

  // Detect tier change for particle burst
  useEffect(() => {
    if (tier !== prevTier) {
      setBurstKey((k) => k + 1);
      setPrevTier(tier);
    }
  }, [tier, prevTier]);

  const tierConfig = {
    low: {
      label: "At Risk",
      color: "#f87171",
      gradientStroke: ["#ef4444", "#f87171"],
      bg: "bg-red-500/8 border-red-500/20",
      glow: "rgba(239,68,68,0.2)",
    },
    medium: {
      label: "Moderate",
      color: "#fbbf24",
      gradientStroke: ["#f59e0b", "#fbbf24"],
      bg: "bg-amber-500/8 border-amber-500/20",
      glow: "rgba(245,158,11,0.2)",
    },
    high: {
      label: "Peak",
      color: "#34d399",
      gradientStroke: ["#10b981", "#34d399"],
      bg: "bg-emerald-500/8 border-emerald-500/20",
      glow: "rgba(52,211,153,0.2)",
    },
  };

  const config = tierConfig[tier];
  const circumference = 2 * Math.PI * 52;
  const dashOffset = circumference * (1 - clampedScore / 100);

  return (
    <section id="demo" className="px-6 py-28 border-t border-white/5 relative overflow-hidden">
      {/* Background radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full pointer-events-none transition-all duration-1000"
        style={{ background: `radial-gradient(circle, ${config.glow} 0%, transparent 60%)` }}
      />

      <div className="max-w-5xl mx-auto" ref={ref}>
        {/* Header */}
        <div className="text-center mb-14">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-300 text-xs font-medium mb-4"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-violet-400" />
            </span>
            Live Behavior Simulator
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight mb-3"
          >
            See your behavior score change in real time
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 dark:text-white/40 text-sm font-medium"
          >
            Move the sliders. This is exactly how BehaviorOS works every day.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Controls */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-7"
          >
            {/* Sleep */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-semibold text-slate-800 dark:text-white/80">😴 Sleep last night</label>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-300 tabular-nums">{sleep}h</span>
              </div>
              <input
                type="range" min={3} max={10} step={0.5}
                value={sleep}
                onChange={(e) => setSleep(parseFloat(e.target.value))}
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                style={{ background: `linear-gradient(to right, #6366f1 ${((sleep - 3) / 7) * 100}%, #1e1b4b ${((sleep - 3) / 7) * 100}%)` }}
              />
              <div className="flex justify-between text-xs text-slate-400 dark:text-white/30 font-medium mt-1">
                <span>3h</span><span>10h</span>
              </div>
            </div>

            {/* Energy */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-semibold text-slate-800 dark:text-white/80">⚡ Energy level</label>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-300 tabular-nums">{energy}/10</span>
              </div>
              <input
                type="range" min={1} max={10} step={1}
                value={energy}
                onChange={(e) => setEnergy(parseInt(e.target.value))}
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                style={{ background: `linear-gradient(to right, #6366f1 ${(energy / 10) * 100}%, #1e1b4b ${(energy / 10) * 100}%)` }}
              />
              <div className="flex justify-between text-xs text-slate-400 dark:text-white/30 font-medium mt-1">
                <span>Exhausted</span><span>Energized</span>
              </div>
            </div>

            {/* Mood */}
            <div>
              <label className="text-sm font-semibold text-slate-800 dark:text-white/80 block mb-3">🧠 Mood</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.keys(moodColors).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMood(m)}
                    className={`text-sm py-2.5 px-3 rounded-xl border transition-all duration-200 text-left font-medium ${
                      mood === m
                        ? "border-indigo-500/80 bg-indigo-500/20 text-white shadow-lg shadow-indigo-500/10"
                        : "border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] text-slate-700 dark:text-white/70 hover:bg-slate-50 dark:hover:bg-[#1a1d33] hover:border-slate-300 dark:hover:border-white/15"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercise toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] hover:border-slate-300 dark:hover:border-white/15 transition-colors">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-white/80">🏃 Exercise today?</p>
                <p className="text-xs text-slate-500 dark:text-[#94a3b8] mt-0.5">+15 points to behavior score</p>
              </div>
              <button
                type="button"
                aria-label="Toggle exercise today"
                aria-pressed={exercise}
                onClick={() => setExercise(!exercise)}
                className={`relative w-11 h-6 rounded-full transition-all duration-300 ${
                  exercise ? "bg-indigo-600 shadow-lg shadow-indigo-600/30" : "bg-white/10"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 shadow-sm ${
                    exercise ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          </motion.div>

          {/* Score output */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-5"
          >
            {/* Score ring */}
            <div
              className={`relative rounded-2xl border p-8 text-center transition-all duration-700 ${config.bg}`}
              style={{ boxShadow: `0 0 40px ${config.glow}, inset 0 0 40px ${config.glow}20` }}
            >
              <p className="text-xs text-slate-500 dark:text-white/40 uppercase tracking-widest mb-5 font-bold">
                Today&apos;s Behavior Score
              </p>

              <div className="relative inline-flex items-center justify-center mb-4">
                {/* Pulse ring behind */}
                <div
                  className="absolute w-[130px] h-[130px] rounded-full animate-pulse-ring"
                  style={{ border: `1px solid ${config.color}30` }}
                />

                <svg width="130" height="130" className="-rotate-90">
                  {/* Background track */}
                  <circle cx="65" cy="65" r="52" fill="none" stroke="currentColor" className="text-slate-200 dark:text-[#1e1b4b]" strokeWidth="9" />
                  {/* Gradient definition */}
                  <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor={config.gradientStroke[0]} />
                      <stop offset="100%" stopColor={config.gradientStroke[1]} />
                    </linearGradient>
                  </defs>
                  {/* Animated score arc */}
                  <motion.circle
                    cx="65" cy="65" r="52"
                    fill="none"
                    stroke="url(#scoreGradient)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: dashOffset }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    style={{ filter: `drop-shadow(0 0 6px ${config.color}80)` }}
                  />
                </svg>

                {/* Particle burst on tier change */}
                <ParticleBurst key={burstKey} trigger={tier} />

                <div className="absolute text-center">
                  <AnimatedScore target={clampedScore} color={config.color} />
                  <div className="text-xs text-slate-400 dark:text-white/40 font-semibold">/100</div>
                </div>
              </div>

              <motion.div
                key={tier}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-sm font-bold tracking-wide"
                style={{ color: config.color }}
              >
                {config.label} Performance
              </motion.div>
            </div>

            {/* AI Insights */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 space-y-3 shadow-sm dark:shadow-none">
              <p className="text-xs text-slate-500 dark:text-[#94a3b8] uppercase tracking-widest font-semibold flex items-center gap-2">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-400" />
                </span>
                BehaviorOS Insights
              </p>
              <AnimatePresence mode="wait">
                <motion.div
                  key={tier}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-2.5"
                >
                  {insights[tier].map((insight, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-white/70 leading-relaxed font-medium"
                    >
                      <span className="text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0">→</span>
                      {insight}
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
