"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type HabitStatus = "completed" | "skipped" | "failed" | "pending" | "avoided";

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

interface HabitItemProps {
  habit: Habit;
  isBadHabit: boolean;
  onUpdate: (id: string, status: HabitStatus) => void;
}

const riskColors: Record<string, string> = {
  low: "text-green-400 bg-green-500/10 border-green-500/20",
  moderate: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  high: "text-orange-400 bg-orange-500/10 border-orange-500/20",
  critical: "text-red-400 bg-red-500/10 border-red-500/20",
};

const failureReasons = ["busy", "forgot", "low_energy", "travel", "other"];
const badHabitReasons = ["stress", "boredom", "craving", "social", "other"];

export default function HabitItem({ habit, isBadHabit, onUpdate }: HabitItemProps) {
  const [showFailReason, setShowFailReason] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");

  const isDone = habit.status === "completed";
  const isAvoided = habit.status === "avoided";
  const isFailed = habit.status === "failed";
  const isSkipped = habit.status === "skipped";
  const isResolved = isDone || isAvoided || isFailed || isSkipped;

  const handleAction = (action: HabitStatus) => {
    if (action === "failed") {
      setShowFailReason(true);
      return;
    }
    onUpdate(habit.id, action);
  };

  const confirmFailure = (reason: string) => {
    setSelectedReason(reason);
    setShowFailReason(false);
    onUpdate(habit.id, "failed");
  };

  const reset = () => {
    setShowFailReason(false);
    onUpdate(habit.id, "pending");
  };

  return (
    <div className={`rounded-xl border transition-all duration-300 overflow-hidden ${
      isDone || isAvoided
        ? "border-emerald-500/25 bg-emerald-50/50 dark:bg-green-500/[0.04]"
        : isFailed
        ? "border-rose-500/25 bg-rose-50/50 dark:bg-red-500/[0.04]"
        : isSkipped
        ? "border-slate-200 dark:border-white/[0.05] bg-slate-50 dark:bg-white/[0.01] opacity-60"
        : "border-slate-200 dark:border-white/[0.07] bg-white dark:bg-white/[0.03] hover:border-slate-300 dark:hover:border-white/[0.1] shadow-xs"
    }`}>
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Icon + color dot */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div
            className="w-1.5 h-8 rounded-full flex-shrink-0"
            style={{ background: habit.color, opacity: isSkipped ? 0.3 : 1 }}
          />
          <span className="text-xl">{habit.icon}</span>
        </div>

        {/* Name + risk */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium truncate ${isSkipped ? "line-through text-slate-400 dark:text-white/30" : "text-slate-800 dark:text-white/85"}`}>
            {habit.name}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-slate-500 dark:text-white/40 capitalize">{habit.category}</span>
            {!isResolved && (
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border ${riskColors[habit.riskLevel]}`}>
                {habit.riskScore}% risk
              </span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        {!isResolved ? (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isBadHabit ? (
              // Bad habit: Avoided / Did it
              <>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleAction("avoided")}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-green-500/10 border border-emerald-200 dark:border-green-500/20 text-emerald-600 dark:text-green-400 text-xs font-semibold hover:bg-emerald-100 dark:hover:bg-green-500/20 transition-colors"
                >
                  ✓ Avoided
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleAction("failed")}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-red-500/10 border border-rose-200 dark:border-red-500/20 text-rose-600 dark:text-red-400 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-red-500/20 transition-colors"
                >
                  ✗ Did it
                </motion.button>
              </>
            ) : (
              // Good habit: Done / Skip / Failed
              <>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleAction("completed")}
                  title="Done"
                  className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-green-500/10 border border-emerald-200 dark:border-green-500/20 text-emerald-600 dark:text-green-400 flex items-center justify-center hover:bg-emerald-100 dark:hover:bg-green-500/20 transition-colors text-sm font-bold"
                >
                  ✓
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleAction("skipped")}
                  title="Skip"
                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.07] text-slate-500 dark:text-white/40 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/[0.08] transition-colors text-sm"
                >
                  →
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleAction("failed")}
                  title="Failed"
                  className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-red-500/10 border border-rose-200 dark:border-red-500/20 text-rose-600 dark:text-red-400 flex items-center justify-center hover:bg-rose-100 dark:hover:bg-red-500/20 transition-colors text-sm font-bold"
                >
                  ✗
                </motion.button>
              </>
            )}
          </div>
        ) : (
          // Status badge + undo
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`text-xs font-semibold px-2 py-1 rounded-lg border ${
              isDone || isAvoided
                ? "text-emerald-700 dark:text-green-400 bg-emerald-50 dark:bg-green-500/10 border-emerald-200 dark:border-green-500/20"
                : isFailed
                ? "text-rose-700 dark:text-red-400 bg-rose-50 dark:bg-red-500/10 border-rose-200 dark:border-red-500/20"
                : "text-slate-600 dark:text-white/40 bg-slate-100 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.06]"
            }`}>
              {isDone ? "Done ✓" : isAvoided ? "Avoided ✓" : isFailed ? "Failed" : "Skipped"}
            </span>
            <button onClick={reset} className="text-[10px] text-slate-400 hover:text-slate-700 dark:text-white/30 dark:hover:text-white/60 transition-colors">
              undo
            </button>
          </div>
        )}
      </div>

      {/* Failure reason picker */}
      <AnimatePresence>
        {showFailReason && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-slate-100 dark:border-white/[0.06] px-4 py-3 bg-slate-50 dark:bg-transparent"
          >
            <p className="text-[11px] text-slate-500 dark:text-white/40 mb-2 font-medium">
              {isBadHabit ? "What triggered it?" : "Why did you fail?"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(isBadHabit ? badHabitReasons : failureReasons).map(r => (
                <button
                  key={r}
                  onClick={() => confirmFailure(r)}
                  className="px-2.5 py-1 rounded-lg text-xs text-slate-700 dark:text-white/50 border border-slate-200 dark:border-white/[0.08] hover:border-red-500/40 hover:text-red-600 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all capitalize"
                >
                  {r.replace("_", " ")}
                </button>
              ))}
              <button
                onClick={() => setShowFailReason(false)}
                className="px-2.5 py-1 rounded-lg text-xs text-slate-400 hover:text-slate-700 dark:text-white/25 dark:hover:text-white/45 transition-colors"
              >
                cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
