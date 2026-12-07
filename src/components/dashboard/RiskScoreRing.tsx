"use client";

import { motion } from "framer-motion";

interface RiskScoreRingProps {
  score: number; // 0-100
}

function getRiskConfig(score: number) {
  if (score <= 30) return { level: "Low Risk", color: "#22c55e", bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.25)", trackColor: "rgba(34,197,94,0.15)" };
  if (score <= 60) return { level: "Moderate", color: "#eab308", bg: "rgba(234,179,8,0.1)", border: "rgba(234,179,8,0.25)", trackColor: "rgba(234,179,8,0.15)" };
  if (score <= 80) return { level: "High Risk", color: "#f97316", bg: "rgba(249,115,22,0.1)", border: "rgba(249,115,22,0.25)", trackColor: "rgba(249,115,22,0.15)" };
  return { level: "Critical", color: "#ef4444", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.25)", trackColor: "rgba(239,68,68,0.15)" };
}

const SIZE = 100;
const STROKE = 8;
const R = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

export default function RiskScoreRing({ score }: RiskScoreRingProps) {
  const config = getRiskConfig(score);
  const offset = CIRC - (score / 100) * CIRC;

  return (
    <div
      className="rounded-2xl border p-4 flex flex-col items-center justify-center h-full min-h-[120px]"
      style={{ background: config.bg, borderColor: config.border }}
    >
      <div className="relative">
        <svg width={SIZE} height={SIZE} className="-rotate-90">
          {/* Track */}
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={config.trackColor} strokeWidth={STROKE} />
          {/* Progress */}
          <motion.circle
            cx={SIZE / 2} cy={SIZE / 2} r={R}
            fill="none"
            stroke={config.color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRC}
            initial={{ strokeDashoffset: CIRC }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            style={{ filter: `drop-shadow(0 0 6px ${config.color})` }}
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-xl font-bold"
            style={{ color: config.color }}
          >
            {score}
          </motion.span>
          <span className="text-[9px] text-slate-500 dark:text-white/40 font-semibold">/100</span>
        </div>
      </div>
      <p className="text-xs font-semibold mt-1" style={{ color: config.color }}>{config.level}</p>
      <p className="text-[10px] text-slate-500 dark:text-white/40 mt-0.5">today&apos;s risk</p>
    </div>
  );
}
