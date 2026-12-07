"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CheckInModalProps {
  onClose: () => void;
  onComplete: (data: { mood: string; energy: number; sleep: number }) => void;
  initialData?: { mood: string; energy: number; sleep: number } | null;
}

const moods = [
  { value: "happy", emoji: "😊", label: "Happy" },
  { value: "excited", emoji: "🤩", label: "Excited" },
  { value: "neutral", emoji: "😐", label: "Neutral" },
  { value: "tired", emoji: "😴", label: "Tired" },
  { value: "stressed", emoji: "😤", label: "Stressed" },
];

export default function CheckInModal({ onClose, onComplete, initialData }: CheckInModalProps) {
  const [step, setStep] = useState(initialData ? 1 : 1);
  const [mood, setMood] = useState(initialData?.mood || "");
  const [energy, setEnergy] = useState(initialData?.energy || 5);
  const [sleep, setSleep] = useState(initialData?.sleep || 7);
  const [done, setDone] = useState(false);

  const handleSubmit = () => {
    setDone(true);
    setTimeout(() => {
      onComplete({ mood, energy, sleep });
    }, 1200);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0f0f1c] border border-slate-200 dark:border-white/[0.08] overflow-hidden shadow-2xl"
      >
        {/* Header */}
        {!done && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/[0.05]">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Daily Behavioral Check-in</p>
              <p className="text-xs text-slate-500 dark:text-white/40">Step {step} of 3 · 60 seconds</p>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 dark:text-white/30 dark:hover:text-white/70 transition-colors p-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Progress dots */}
        {!done && (
          <div className="flex gap-1.5 px-6 pt-3">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full flex-1 transition-all duration-300 ${
                  s <= step ? "bg-indigo-600 dark:bg-indigo-500" : "bg-slate-200 dark:bg-white/[0.08]"
                }`}
              />
            ))}
          </div>
        )}

        <div className="p-6">
          <AnimatePresence mode="wait">
            {done ? (
              // Success state
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-6 flex flex-col items-center text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="text-5xl mb-4"
                >
                  🎉
                </motion.div>
                <p className="text-base font-bold text-slate-900 dark:text-white mb-1">Check-in Logged!</p>
                <p className="text-xs text-slate-500 dark:text-white/40">Risk predictions calibrated for today</p>
              </motion.div>
            ) : step === 1 ? (
              // Step 1: Mood
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">How are you feeling today?</p>
                <p className="text-xs text-slate-500 dark:text-white/40 mb-5">Select what best reflects your state</p>
                <div className="grid grid-cols-5 gap-2 mb-6">
                  {moods.map((m) => (
                    <button
                      key={m.value}
                      onClick={() => setMood(m.value)}
                      className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border transition-all ${
                        mood === m.value
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-500/20 scale-105 shadow-sm"
                          : "border-slate-200 dark:border-white/[0.07] bg-slate-50 dark:bg-white/[0.03] hover:border-slate-300 dark:hover:border-white/[0.15]"
                      }`}
                    >
                      <span className="text-2xl">{m.emoji}</span>
                      <span
                        className={`text-[10px] font-semibold ${
                          mood === m.value ? "text-indigo-600 dark:text-indigo-300" : "text-slate-600 dark:text-white/40"
                        }`}
                      >
                        {m.label}
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  disabled={!mood}
                  onClick={() => setStep(2)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 transition-all"
                >
                  Continue →
                </button>
              </motion.div>
            ) : step === 2 ? (
              // Step 2: Energy
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">What is your energy level?</p>
                <p className="text-xs text-slate-500 dark:text-white/40 mb-6">1 = completely exhausted, 10 = peak flow</p>

                <div className="text-center mb-6">
                  <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400">{energy}</span>
                  <span className="text-slate-400 dark:text-white/30 text-sm font-semibold"> / 10</span>
                </div>

                <input
                  type="range"
                  min={1}
                  max={10}
                  value={energy}
                  onChange={(e) => setEnergy(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-white/[0.1] rounded-lg appearance-none cursor-pointer accent-indigo-600 mb-6"
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-600 dark:text-white/60 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/25"
                  >
                    Next →
                  </button>
                </div>
              </motion.div>
            ) : (
              // Step 3: Sleep
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">How many hours did you sleep?</p>
                <p className="text-xs text-slate-500 dark:text-white/40 mb-6">Last night&apos;s total sleep duration</p>

                <div className="text-center mb-6">
                  <span className="text-4xl font-black text-indigo-600 dark:text-indigo-400">{sleep}</span>
                  <span className="text-slate-400 dark:text-white/30 text-sm font-semibold"> hours</span>
                </div>

                <input
                  type="range"
                  min={3}
                  max={12}
                  step={0.5}
                  value={sleep}
                  onChange={(e) => setSleep(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-white/[0.1] rounded-lg appearance-none cursor-pointer accent-indigo-600 mb-6"
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => setStep(2)}
                    className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-600 dark:text-white/60 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/25"
                  >
                    Complete Check-in ✓
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
