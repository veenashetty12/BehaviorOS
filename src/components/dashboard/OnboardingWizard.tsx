"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface StarterHabit {
  name: string;
  category: string;
  icon: string;
  color: string;
  habitType: "good" | "bad";
}

const STARTER_HABITS: StarterHabit[] = [
  { name: "Morning Workout", category: "health", icon: "🏃", color: "#6366f1", habitType: "good" },
  { name: "Read 20 Mins", category: "learning", icon: "📚", color: "#8b5cf6", habitType: "good" },
  { name: "10m Meditation", category: "mindfulness", icon: "🧘", color: "#14b8a6", habitType: "good" },
  { name: "Drink 2.5L Water", category: "health", icon: "💧", color: "#06b6d4", habitType: "good" },
  { name: "Sleep 8 Hours", category: "health", icon: "💤", color: "#3b82f6", habitType: "good" },
  { name: "Deep Work Block", category: "productivity", icon: "💻", color: "#f97316", habitType: "good" },
];

const MOODS = [
  { id: "happy", emoji: "😊", label: "Happy" },
  { id: "excited", emoji: "🤩", label: "Excited" },
  { id: "neutral", emoji: "😐", label: "Neutral" },
  { id: "tired", emoji: "😴", label: "Tired" },
  { id: "stressed", emoji: "😤", label: "Stressed" },
] as const;

interface OnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export default function OnboardingWizard({ isOpen, onClose, onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedHabits, setSelectedHabits] = useState<StarterHabit[]>([
    STARTER_HABITS[0],
    STARTER_HABITS[1],
  ]);
  const [customHabitName, setCustomHabitName] = useState("");

  // Step 2: Check-in Baseline
  const [sleep, setSleep] = useState<number>(7.5);
  const [energy, setEnergy] = useState<number>(7);
  const [mood, setMood] = useState<"happy" | "excited" | "neutral" | "tired" | "stressed">("happy");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const toggleStarterHabit = (habit: StarterHabit) => {
    if (selectedHabits.some((h) => h.name === habit.name)) {
      setSelectedHabits((prev) => prev.filter((h) => h.name !== habit.name));
    } else {
      setSelectedHabits((prev) => [...prev, habit]);
    }
  };

  const addCustomHabit = () => {
    if (!customHabitName.trim()) return;
    const exists = selectedHabits.some(
      (h) => h.name.toLowerCase() === customHabitName.trim().toLowerCase()
    );
    if (!exists) {
      setSelectedHabits((prev) => [
        ...prev,
        {
          name: customHabitName.trim(),
          category: "productivity",
          icon: "🎯",
          color: "#6366f1",
          habitType: "good",
        },
      ]);
    }
    setCustomHabitName("");
  };

  const handleFinish = async () => {
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          habits: selectedHabits,
          checkin: {
            mood,
            energyLevel: energy,
            sleepHours: sleep,
          },
          completed: true,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to complete setup");
      }

      onComplete();
    } catch {
      setError("Failed to save onboarding setup. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = async () => {
    setSubmitting(true);
    try {
      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: true }),
      });
      onComplete();
    } catch {
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#0c0d16] border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 pb-4 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
                Setup Wizard • Step {step} of 3
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
              {step === 1 && "Choose Your Core Habits"}
              {step === 2 && "Record Today's Baseline Telemetry"}
              {step === 3 && "Your Intelligence Unlock Roadmap"}
            </h2>
          </div>
          <button
            onClick={handleSkip}
            disabled={submitting}
            className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:text-white/40 dark:hover:text-white transition-colors"
          >
            Skip for now
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {error && (
            <div className="p-3 text-xs rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* ── STEP 1: CHOOSE HABITS ── */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <p className="text-xs text-slate-600 dark:text-white/60">
                  Select 1 to 3 anchor habits to initialize your personal behavior models. You can easily add or customize more later.
                </p>

                {/* Habit Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STARTER_HABITS.map((habit) => {
                    const isSelected = selectedHabits.some((h) => h.name === habit.name);
                    return (
                      <button
                        type="button"
                        key={habit.name}
                        onClick={() => toggleStarterHabit(habit)}
                        className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-indigo-50/70 dark:bg-indigo-500/15 border-indigo-500/40 text-slate-900 dark:text-white shadow-xs"
                            : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-white/70 hover:border-slate-300 dark:hover:border-white/[0.12]"
                        }`}
                      >
                        <span className="text-2xl p-2 rounded-xl bg-white dark:bg-white/[0.06] border border-slate-100 dark:border-white/[0.04]">
                          {habit.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold truncate">{habit.name}</p>
                          <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-white/40">
                            {habit.category}
                          </span>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            isSelected
                              ? "bg-indigo-600 text-white"
                              : "border border-slate-300 dark:border-white/20"
                          }`}
                        >
                          {isSelected && "✓"}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Habit input */}
                <div className="pt-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-white/60 mb-1.5 block">
                    Or create your own custom habit:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customHabitName}
                      onChange={(e) => setCustomHabitName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addCustomHabit()}
                      placeholder="e.g., Code for 1 hour, Avoid Sugar..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={addCustomHabit}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-white/[0.1] dark:hover:bg-white/[0.15] transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 text-xs text-slate-500 dark:text-white/40">
                  <span>{selectedHabits.length} selected</span>
                  <span>Recommended: 2–3 habits</span>
                </div>
              </motion.div>
            )}

            {/* ── STEP 2: CHECKIN BASELINE ── */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-5"
              >
                <p className="text-xs text-slate-600 dark:text-white/60">
                  BehaviorOS synchronizes physiological signals with behavioral outcomes. How are you feeling today?
                </p>

                {/* Mood Selector */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-white/60 mb-2 block">
                    Current Mood
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {MOODS.map((m) => (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setMood(m.id)}
                        className={`flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer ${
                          mood === m.id
                            ? "bg-indigo-50/80 dark:bg-indigo-500/20 border-indigo-500/50 scale-105 shadow-sm"
                            : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-white/[0.12]"
                        }`}
                      >
                        <span className="text-2xl mb-1">{m.emoji}</span>
                        <span className="text-[10px] font-bold text-slate-700 dark:text-white/80">
                          {m.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sleep Hours Slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-white/60">
                      Sleep Last Night
                    </label>
                    <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {sleep} hrs
                    </span>
                  </div>
                  <input
                    type="range"
                    min="3"
                    max="12"
                    step="0.5"
                    value={sleep}
                    onChange={(e) => setSleep(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-white/[0.08] rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 dark:text-white/30 mt-1">
                    <span>3h (Deprived)</span>
                    <span>7–8h (Optimal)</span>
                    <span>12h</span>
                  </div>
                </div>

                {/* Energy Level Slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-700 dark:text-white/60">
                      Energy Level (1–10)
                    </label>
                    <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {energy}/10
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={energy}
                    onChange={(e) => setEnergy(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-white/[0.08] rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 dark:text-white/30 mt-1">
                    <span>1 (Exhausted)</span>
                    <span>5 (Moderate)</span>
                    <span>10 (Peak Energy)</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 3: INTELLIGENCE ROADMAP ── */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <p className="text-xs text-slate-600 dark:text-white/60">
                  Unlike traditional checklists, BehaviorOS gets progressively smarter as you log. Here is how your engines will unlock:
                </p>

                <div className="space-y-3">
                  {/* Day 1 */}
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                    <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                      ✓
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                          Day 1: Telemetry Baseline (Active)
                        </h4>
                        <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full">
                          Unlocked
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-700/80 dark:text-emerald-200/70 mt-0.5">
                        Your {selectedHabits.length} habits and initial physiological baseline are initialized.
                      </p>
                    </div>
                  </div>

                  {/* Day 7 */}
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/[0.08] text-slate-600 dark:text-white/50 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      7d
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white/80">
                          Day 7: Failure Risk Gauge
                        </h4>
                        <span className="text-[10px] text-slate-500 dark:text-white/40">In 7 Days</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-white/40 mt-0.5">
                        Computes your 0–100% daily failure risk before the day begins based on 4-factor risk scoring.
                      </p>
                    </div>
                  </div>

                  {/* Day 14 */}
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/[0.08] text-slate-600 dark:text-white/50 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      14d
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-800 dark:text-white/80">
                          Day 14: Failure Root Cause Engine
                        </h4>
                        <span className="text-[10px] text-slate-500 dark:text-white/40">In 14 Days</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-white/40 mt-0.5">
                        Pinpoints the exact days and triggers (e.g., &quot;Tuesdays after &lt;6h sleep&quot;) causing slips.
                      </p>
                    </div>
                  </div>

                  {/* Day 21 */}
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/[0.06]">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      21d
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-purple-700 dark:text-purple-300">
                          Day 21: Pearson Correlation Engine
                        </h4>
                        <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold">Full AI Intelligence</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-white/40 mt-0.5">
                        Discovers hidden cross-correlations between your sleep, mood, energy, and habit completion rates.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="p-6 pt-4 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2)}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-white/60 dark:hover:text-white transition-colors"
            >
              ← Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 2 | 3)}
              disabled={step === 1 && selectedHabits.length === 0}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25 transition-all cursor-pointer disabled:opacity-50"
            >
              Continue →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white shadow-lg shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {submitting ? (
                "Setting up..."
              ) : (
                <>
                  <span>Enter Dashboard</span>
                  <span>⚡</span>
                </>
              )}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
