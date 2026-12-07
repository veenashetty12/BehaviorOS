"use client";

import { motion } from "framer-motion";
import { getRiskConfig } from "@/lib/risk";

interface RiskGaugeProps {
  score: number;
  level: string;
  gated: boolean;
  daysNeeded: number;
  factors: { reason: string; weight: number }[];
  checkin: { mood: string; energy: number; sleep: number } | null;
  onCheckIn: () => void;
  onEditCheckIn?: () => void;
}

const moodEmoji: Record<string, string> = {
  happy: "😊",
  excited: "🤩",
  neutral: "😐",
  tired: "😴",
  stressed: "😤",
};

function Ring({ score, color, size }: { score: number; color: string; size: number }) {
  const STROKE = 8;
  const R = (size - STROKE) / 2;
  const CIRC = 2 * Math.PI * R;
  const offset = CIRC - (score / 100) * CIRC;

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke="currentColor" className="text-slate-200 dark:text-white/[0.08]" strokeWidth={STROKE} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={R}
          fill="none"
          stroke={color}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={{ strokeDashoffset: CIRC }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          style={{ filter: `drop-shadow(0 0 8px ${color}66)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, type: "spring" }}
          className="text-2xl sm:text-3xl font-black"
          style={{ color }}
        >
          {score}
        </motion.span>
        <span className="text-[9px] font-bold text-slate-400 dark:text-white/25 -mt-0.5">/ 100</span>
      </div>
    </div>
  );
}

export default function RiskGauge({
  score,
  level,
  gated,
  daysNeeded,
  factors,
  checkin,
  onCheckIn,
  onEditCheckIn,
}: RiskGaugeProps) {
  // State 1: No check-in yet
  if (!checkin) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={onCheckIn}
        className="rounded-3xl border border-dashed border-indigo-300 dark:border-indigo-500/30 bg-indigo-50/40 dark:bg-[#121422] p-5 sm:p-6 cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:bg-indigo-50/70 dark:hover:bg-[#16192e] transition-all duration-300 group shadow-sm"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-[#1a1d33] border border-indigo-200 dark:border-indigo-500/20 flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-105 transition-transform">
            🧠
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1">
              Behavior Intelligence
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              Start today&apos;s 60-second check-in
            </p>
            <p className="text-xs text-slate-500 dark:text-[#94a3b8] mt-0.5">
              Log mood, energy, and sleep to generate real-time predictive risk modeling
            </p>
          </div>
          <motion.div
            animate={{ x: [0, 4, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-indigo-600 dark:text-purple-400 text-xl font-bold flex-shrink-0"
          >
            →
          </motion.div>
        </div>
      </motion.div>
    );
  }

  const risk = getRiskConfig(score);

  // State 2: Gated (not enough data)
  if (gated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-indigo-50 dark:bg-[#1a1d33] border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center text-2xl flex-shrink-0">
            🔒
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1">
              Behavior Intelligence
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              Calibrating your personal risk model...
            </p>
            <p className="text-xs text-slate-500 dark:text-[#94a3b8] mt-1">
              {daysNeeded > 0 ? (
                <>
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{daysNeeded} more days</span> of check-ins needed to unlock predictions
                </>
              ) : (
                "Almost ready — keep logging daily"
              )}
            </p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-4 w-full h-2 rounded-full bg-slate-100 dark:bg-[#1a1d33]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(((7 - daysNeeded) / 7) * 100, 100)}%` }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
          />
        </div>
        {/* Biometrics */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center gap-4 flex-wrap">
          <span className="text-xs text-slate-600 dark:text-white/70 font-medium">
            {moodEmoji[checkin.mood] || "😐"} {checkin.mood}
          </span>
          <span className="text-xs text-slate-600 dark:text-white/70 font-medium">
            ⚡ {checkin.energy}/10 energy
          </span>
          <span className="text-xs text-slate-600 dark:text-white/70 font-medium">
            😴 {checkin.sleep}h sleep
          </span>
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 ml-auto flex items-center gap-1">
            ✓ Logged for today
          </span>
        </div>
      </motion.div>
    );
  }

  // State 3: Full risk gauge (HERO)
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 overflow-hidden relative shadow-sm dark:shadow-none"
      style={{
        borderLeftColor: risk.color,
        borderLeftWidth: "4px",
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-1">
          <span>⚡</span> Predictive Risk Engine
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={onEditCheckIn}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Edit Biometrics
          </button>
        </div>
      </div>

      {/* Ring + Info side by side */}
      <div className="flex items-center gap-5 sm:gap-6">
        <Ring score={score} color={risk.color} size={110} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {risk.label}
            </h2>
            <span className="text-base">{risk.icon}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-[#94a3b8] mb-3">
            Today&apos;s habit failure probability forecast
          </p>

          {/* Biometrics inline */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-white/80 font-medium">
              {moodEmoji[checkin.mood]} {checkin.mood}
            </span>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-white/80 font-medium">
              ⚡ {checkin.energy}/10
            </span>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-white/80 font-medium">
              😴 {checkin.sleep}h
            </span>
          </div>
        </div>
      </div>

      {/* Risk factors */}
      {factors.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.05] space-y-2">
          <p className="text-[10px] font-bold text-slate-400 dark:text-white/30 uppercase tracking-widest">
            Contributing Risk Drivers
          </p>
          {factors.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.08 }}
              className="flex items-start gap-2.5"
            >
              <div
                className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                style={{ background: f.weight > 15 ? risk.color : "currentColor" }}
              />
              <p className="text-xs text-slate-600 dark:text-white/60 leading-relaxed">
                {f.reason}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
