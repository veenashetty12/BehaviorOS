"use client";

import { motion } from "framer-motion";
import { getRiskConfig } from "@/lib/risk";

interface IntelligenceCardProps {
  checkinDone: boolean;
  checkin: { mood: string; energy: number; sleep: number } | null;
  riskScore: number;
  riskGated: boolean;         // true if < 7 days of data
  riskDaysNeeded: number;     // days until risk is ungated
  riskFactors: { reason: string; weight: number }[];  // from server, not hardcoded
  onCheckIn: () => void;
  onEditCheckIn?: () => void;
}

const moodEmoji: Record<string, string> = {
  happy: "😊", excited: "🤩", neutral: "😐", tired: "😴", stressed: "😤",
};



// ── SVG Ring ──
function RiskRing({ score, color }: { score: number; color: string }) {
  const SIZE = 72;
  const STROKE = 6;
  const R = (SIZE - STROKE) / 2;
  const CIRC = 2 * Math.PI * R;
  const offset = CIRC - (score / 100) * CIRC;

  return (
    <div className="relative flex-shrink-0">
      <svg width={SIZE} height={SIZE} className="-rotate-90">
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={`${color}22`} strokeWidth={STROKE} />
        <motion.circle
          cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none"
          stroke={color} strokeWidth={STROKE} strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={{ strokeDashoffset: CIRC }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          style={{ filter: `drop-shadow(0 0 5px ${color}88)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
          className="text-lg font-black" style={{ color }}>{score}</motion.span>
        <span className="text-[8px] text-slate-400 dark:text-white/30 font-semibold">/100</span>
      </div>
    </div>
  );
}

export default function IntelligenceCard({
  checkinDone, checkin, riskScore, riskGated, riskDaysNeeded, riskFactors, onCheckIn, onEditCheckIn,
}: IntelligenceCardProps) {

  // ── State 1: No check-in yet ──
  if (!checkinDone || !checkin) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        onClick={onCheckIn}
        className="rounded-2xl border border-dashed border-indigo-200 dark:border-white/[0.1] bg-indigo-50/50 dark:bg-white/[0.02] p-5 cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500/30 hover:bg-indigo-50/80 dark:hover:bg-indigo-500/[0.04] transition-all duration-300 group shadow-xs"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 flex items-center justify-center text-xl flex-shrink-0 group-hover:scale-105 transition-transform">
            🧠
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-slate-900 dark:text-white/90">Unlock today&apos;s behavior intelligence</p>
            <p className="text-xs text-slate-500 dark:text-white/40 mt-0.5">Complete your 60-second check-in to see your risk score and habit predictions</p>
          </div>
          <motion.div animate={{ x: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="text-indigo-600 dark:text-indigo-400 text-sm font-bold flex-shrink-0">→</motion.div>
        </div>
      </motion.div>
    );
  }

  const risk = getRiskConfig(riskScore);

  // ── State 2: Check-in done but insufficient data for risk ──
  if (riskGated) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-white/[0.03] p-5 shadow-sm dark:shadow-none">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 flex items-center justify-center text-xl flex-shrink-0">🧠</div>
          <div className="flex-1">
            <p className="text-[10px] font-bold text-indigo-600 dark:text-white/40 uppercase tracking-widest mb-0.5">Behavior Intelligence</p>
            <p className="text-sm font-bold text-slate-900 dark:text-white/80">Building your risk model...</p>
            <p className="text-xs text-slate-500 dark:text-white/40 mt-0.5">
              {riskDaysNeeded > 0
                ? `${riskDaysNeeded} more days of check-ins needed for accurate predictions`
                : "Almost there — keep logging daily"}
            </p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(((7 - riskDaysNeeded) / 7) * 100, 100)}%` }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
          />
        </div>
        {/* Biometrics strip */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-white/[0.05] flex items-center gap-4 flex-wrap">
          <span className="text-xs text-slate-600 dark:text-white/50 font-medium">{moodEmoji[checkin.mood] || "😐"} {checkin.mood}</span>
          <span className="text-xs text-slate-600 dark:text-white/50 font-medium">⚡ {checkin.energy}/10</span>
          <span className="text-xs text-slate-600 dark:text-white/50 font-medium">😴 {checkin.sleep}h</span>
          <span className="text-[10px] text-emerald-600 dark:text-green-400 font-bold ml-auto">✓ logged today</span>
        </div>
      </motion.div>
    );
  }

  // ── State 3: Full intelligence view ──
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 dark:border-transparent p-5 overflow-hidden relative bg-white dark:bg-[#121422] shadow-sm dark:shadow-none"
      style={{
        borderLeftColor: risk.color,
        borderLeftWidth: "4px",
      }}
    >
      {/* Header: ring + label */}
      <div className="flex items-start gap-4">
        <RiskRing score={riskScore} color={risk.color} />
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-indigo-600 dark:text-white/40 uppercase tracking-widest mb-1">Behavior Intelligence</p>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 dark:text-white">{risk.label}</h2>
            {/* Accessibility: icon alongside color */}
            <span className="text-sm">{risk.icon}</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-white/40">today&apos;s performance forecast</p>
        </div>
      </div>

      {/* Risk factors — from server, not hardcoded */}
      <div className="mt-4 space-y-2">
        {riskFactors.map((f, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: f.weight > 15 ? risk.color : "currentColor" }} />
            <p className="text-xs text-slate-600 dark:text-white/60 leading-relaxed font-medium">{f.reason}</p>
          </motion.div>
        ))}
      </div>

      {/* Biometrics strip */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.05] flex items-center gap-4 flex-wrap">
        <span className="text-xs text-slate-600 dark:text-white/50 font-medium">{moodEmoji[checkin.mood] || "😐"} {checkin.mood}</span>
        <span className="text-xs text-slate-600 dark:text-white/50 font-medium">⚡ {checkin.energy}/10</span>
        <span className="text-xs text-slate-600 dark:text-white/50 font-medium">😴 {checkin.sleep}h</span>
        <button onClick={onEditCheckIn} className="ml-auto text-[11px] font-medium text-slate-400 hover:text-indigo-600 dark:text-white/30 dark:hover:text-indigo-400 transition-colors">
          Edit check-in
        </button>
      </div>
    </motion.div>
  );
}
