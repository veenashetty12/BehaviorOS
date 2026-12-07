"use client";

import { motion } from "framer-motion";

interface CheckInBannerProps {
  done: boolean;
  checkin: { mood: string; energy: number; sleep: number };
  onStart: () => void;
}

const moodEmoji: Record<string, string> = {
  happy: "😊", excited: "🤩", neutral: "😐", tired: "😴", stressed: "😤",
};

const energyColor = (e: number) =>
  e >= 7 ? "text-green-400" : e >= 4 ? "text-amber-400" : "text-red-400";

export default function CheckInBanner({ done, checkin, onStart }: CheckInBannerProps) {
  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-emerald-500/25 bg-emerald-50/50 dark:bg-green-500/[0.05] p-4 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-green-500/10 border border-emerald-200 dark:border-green-500/20 flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white/90">Today&apos;s check-in done</p>
            <p className="text-xs text-slate-500 dark:text-white/50 mt-0.5">
              {moodEmoji[checkin.mood]} {checkin.mood} · ⚡ {checkin.energy}/10 energy · 😴 {checkin.sleep}h sleep
            </p>
          </div>
        </div>
        <button className="text-xs text-slate-400 hover:text-slate-700 dark:text-white/30 dark:hover:text-white/70 transition-colors flex-shrink-0">
          Edit
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-500/[0.07] p-4"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/20 flex items-center justify-center flex-shrink-0">
            <span className="text-sm">☀️</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white/90">Start your daily check-in</p>
            <p className="text-xs text-slate-500 dark:text-white/50 mt-0.5">Takes less than 60 seconds · Unlocks daily insights</p>
          </div>
        </div>
        <motion.button
          onClick={onStart}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex-shrink-0 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/35 transition-all duration-200"
        >
          Check in →
        </motion.button>
      </div>
    </motion.div>
  );
}
