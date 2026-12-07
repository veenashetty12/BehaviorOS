"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getRiskColor } from "@/lib/risk";

type HabitStatus = "pending" | "completed" | "avoided" | "skipped" | "failed";

interface Habit {
  id: string;
  name: string;
  category: string;
  habitType: string;
  color: string;
  icon: string;
  riskScore: number;
  riskLevel: string;
  status: HabitStatus;
}

interface HabitRowProps {
  habit: Habit;
  onUpdate: (id: string, status: HabitStatus, reason?: string) => void;
}

const failReasons = ["busy", "forgot", "low energy", "travel", "other"];
const badReasons = ["stress", "boredom", "craving", "social", "other"];

export default function HabitRow({ habit, onUpdate }: HabitRowProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showReason, setShowReason] = useState(false);
  const isBad = habit.habitType === "bad";

  const isDone = habit.status === "completed" || habit.status === "avoided";
  const isFailed = habit.status === "failed";
  const isSkipped = habit.status === "skipped";
  const isResolved = isDone || isFailed || isSkipped;

  const primaryAction = () => {
    if (isResolved) return;
    onUpdate(habit.id, isBad ? "avoided" : "completed");
  };

  return (
    <div className={`group relative transition-all duration-300 ${isSkipped ? "opacity-40" : ""}`}>
      <div
        className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl border transition-all duration-200 ${
          isDone
            ? "bg-slate-50/80 dark:bg-[#121422]/60 border-slate-200/80 dark:border-white/[0.04]"
            : isFailed
            ? "bg-rose-50/60 dark:bg-rose-500/[0.08] border-rose-200 dark:border-rose-500/20"
            : "bg-white dark:bg-[#121422] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.15] shadow-xs"
        }`}
      >
        {/* Tap-to-complete circle */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={primaryAction}
          disabled={isResolved}
          className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
            isDone
              ? "border-emerald-500 bg-emerald-500 text-white"
              : isFailed
              ? "border-rose-500 bg-rose-500/20 text-rose-500"
              : isSkipped
              ? "border-slate-300 dark:border-white/10"
              : "border-slate-300 dark:border-white/20 hover:scale-110"
          }`}
          style={!isResolved ? { borderColor: habit.color } : {}}
          aria-label={isBad ? "Mark avoided" : "Mark done"}
        >
          <AnimatePresence>
            {isDone && (
              <motion.svg
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
                className="w-3.5 h-3.5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </motion.svg>
            )}
            {isFailed && (
              <motion.svg
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-3.5 h-3.5 text-rose-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </motion.svg>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Color strip */}
        <div
          className="w-1 h-5 rounded-full flex-shrink-0 transition-opacity duration-300"
          style={{ background: habit.color, opacity: isDone ? 0.3 : 1 }}
        />

        {/* Name */}
        <div className="flex-1 min-w-0">
          <p
            className={`text-sm font-medium transition-all duration-300 ${
              isDone
                ? "line-through text-slate-400 dark:text-white/30"
                : "text-slate-800 dark:text-white/90"
            }`}
          >
            <span className="mr-1.5">{habit.icon}</span>
            {habit.name}
          </p>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Risk indicator — only show if pending + risk > 40 */}
          {!isResolved && habit.riskScore > 40 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: getRiskColor(habit.riskScore) }} />
              <span className="text-[10px] font-bold" style={{ color: getRiskColor(habit.riskScore) }}>
                {habit.riskScore}%
              </span>
            </motion.div>
          )}

          {/* Status badge */}
          {isResolved && (
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                isDone
                  ? "bg-emerald-50 dark:bg-green-500/10 text-emerald-700 dark:text-green-400"
                  : isFailed
                  ? "bg-rose-50 dark:bg-red-500/10 text-rose-700 dark:text-red-400"
                  : "bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-white/40"
              }`}
            >
              {habit.status === "completed" ? "Done" : habit.status === "avoided" ? "Resisted" : habit.status}
            </span>
          )}

          {/* More options — only on pending */}
          {!isResolved && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="opacity-70 group-hover:opacity-100 text-slate-400 hover:text-slate-700 dark:text-white/30 dark:hover:text-white transition-all p-1 text-base leading-none"
                aria-label="More actions"
              >
                ···
              </button>

              <AnimatePresence>
                {showMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-1 z-20 bg-white dark:bg-[#141420] border border-slate-200 dark:border-white/[0.08] rounded-xl shadow-xl overflow-hidden min-w-[130px]"
                  >
                    {isBad ? (
                      <button
                        onClick={() => {
                          onUpdate(habit.id, "failed");
                          setShowMenu(false);
                          setShowReason(true);
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs text-rose-600 dark:text-red-400 hover:bg-rose-50 dark:hover:bg-red-500/10 transition-colors font-medium"
                      >
                        ✗ Slipped up
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            onUpdate(habit.id, "skipped");
                            setShowMenu(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs text-slate-600 dark:text-white/60 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors border-b border-slate-100 dark:border-white/[0.05]"
                        >
                          → Skip today
                        </button>
                        <button
                          onClick={() => {
                            setShowMenu(false);
                            setShowReason(true);
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs text-rose-600 dark:text-red-400 hover:bg-rose-50 dark:hover:bg-red-500/10 transition-colors font-medium"
                        >
                          ✗ Mark failed
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => setShowMenu(false)}
                      className="w-full text-left px-4 py-2 text-xs text-slate-400 dark:text-white/30 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors border-t border-slate-100 dark:border-white/[0.05]"
                    >
                      Cancel
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Undo */}
          {isResolved && (
            <button
              onClick={() => onUpdate(habit.id, "pending")}
              className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 dark:text-white/30 dark:hover:text-white/70 transition-colors ml-1 px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-white/[0.05]"
            >
              Undo
            </button>
          )}
        </div>
      </div>

      {/* Failure reason sheet */}
      <AnimatePresence>
        {showReason && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3.5 py-3 border-t border-slate-100 dark:border-white/[0.04] bg-slate-50 dark:bg-white/[0.01] rounded-b-2xl">
              <p className="text-[11px] font-medium text-slate-500 dark:text-white/40 mb-2">
                {isBad ? "What triggered the habit?" : "What was the barrier?"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(isBad ? badReasons : failReasons).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      onUpdate(habit.id, "failed", r);
                      setShowReason(false);
                    }}
                    className="px-2.5 py-1 rounded-lg text-xs text-slate-700 dark:text-white/60 bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.07] hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/[0.07] transition-all capitalize font-medium"
                  >
                    {r}
                  </button>
                ))}
                <button
                  onClick={() => setShowReason(false)}
                  className="px-2.5 py-1 text-xs text-slate-400 hover:text-slate-600 dark:text-white/30 dark:hover:text-white/50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
