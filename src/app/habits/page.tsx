"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PaymentModal from "@/components/payment/PaymentModal";
import { HabitTemplates } from "@/components/dashboard/HabitTemplates";
import { useAPI } from "@/lib/use-api";

interface Habit {
  id: string;
  name: string;
  category: string;
  habitType: string;
  color: string;
  icon: string | null;
  frequency: string;
  targetTime: string | null;
  isArchived: boolean;
}

const categories = [
  { value: "health", label: "Health", emoji: "💪" },
  { value: "learning", label: "Learning", emoji: "📚" },
  { value: "productivity", label: "Productivity", emoji: "⚡" },
  { value: "mindfulness", label: "Mindfulness", emoji: "🧘" },
  { value: "other", label: "Other", emoji: "📌" },
];

const colors = [
  "#6366f1", "#8b5cf6", "#a855f7", "#ec4899",
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#14b8a6", "#06b6d4", "#3b82f6", "#64748b",
];

const timeslots = [
  { value: "morning", label: "Morning", emoji: "🌅" },
  { value: "afternoon", label: "Afternoon", emoji: "☀️" },
  { value: "evening", label: "Evening", emoji: "🌆" },
  { value: "night", label: "Night", emoji: "🌙" },
];

const iconOptions = [
  "🏃", "📚", "🧘", "💧", "🏋️", "✍️", "🎯", "💤",
  "🥗", "📵", "🚭", "🍕", "🧠", "🎵", "🌿", "💊",
  "☕", "🚴", "🚶", "🎨", "💻", "🌱", "🍳", "💡",
];

export default function HabitsPage() {
  const { data: cachedHabits, error: loadError, loading, mutate } = useAPI<Habit[]>("/api/habits");
  const habits = cachedHabits ?? [];
  const setHabits = useCallback(
    (updater: Habit[] | ((prev: Habit[]) => Habit[])) => {
      mutate(
        (current) => {
          const prev = current?.data ?? [];
          const next = typeof updater === "function" ? updater(prev) : updater;
          return { success: true, data: next };
        },
        { revalidate: false }
      );
    },
    [mutate]
  );
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<"all" | "good" | "bad">("all");

  // Edit / Archive state
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deletingHabitId, setDeletingHabitId] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [habitType, setHabitType] = useState<"good" | "bad">("good");
  const [category, setCategory] = useState("health");
  const [color, setColor] = useState("#6366f1");
  const [icon, setIcon] = useState("🎯");
  const [targetTime, setTargetTime] = useState<string | null>(null);

  const fetchHabits = useCallback(async () => {
    await mutate();
  }, [mutate]);

  const resetForm = () => {
    setName("");
    setHabitType("good");
    setCategory("health");
    setColor("#6366f1");
    setIcon("🎯");
    setTargetTime(null);
    setShowForm(false);
    setEditingHabit(null);
  };

  const startEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setName(habit.name);
    setHabitType(habit.habitType as "good" | "bad");
    setCategory(habit.category);
    setColor(habit.color);
    setIcon(habit.icon || "🎯");
    setTargetTime(habit.targetTime || null);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);

    try {
      if (editingHabit) {
        // PATCH existing habit
        const res = await fetch(`/api/habits/${editingHabit.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            category,
            color,
            icon,
            targetTime: targetTime || null,
          }),
        });
        const json = await res.json();
        if (json.success) {
          setHabits((prev) => prev.map((h) => (h.id === editingHabit.id ? json.data : h)));
          resetForm();
        } else {
          setError(json.error || "Failed to update habit");
        }
      } else {
        // POST new habit
        const res = await fetch("/api/habits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            habitType,
            category,
            color,
            icon,
            targetTime: targetTime || undefined,
          }),
        });
        const json = await res.json();
        if (json.success) {
          setHabits((prev) => [...prev, json.data]);
          resetForm();
        } else {
          setError(json.error || "Failed to create habit");
          if (json.requiresUpgrade) {
            setShowPaymentModal(true);
          }
        }
      }
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/habits/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setHabits((prev) => prev.filter((h) => h.id !== id));
        setDeletingHabitId(null);
      } else {
        setError(json.error || "Failed to archive habit");
      }
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  };

  const goodHabits = habits.filter((h) => h.habitType === "good");
  const badHabits = habits.filter((h) => h.habitType === "bad");

  const displayedHabits = habits.filter((h) => {
    if (filter === "good") return h.habitType === "good";
    if (filter === "bad") return h.habitType === "bad";
    return true;
  });

  if (loading && !cachedHabits) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="h-20 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
          <div className="h-20 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
          <div className="h-20 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
        </div>
        <div className="h-16 w-full animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
        <div className="h-16 w-full animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
        <div className="h-16 w-full animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Top Header ── */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Habits Management</h1>
          <p className="text-sm text-slate-500 dark:text-white/40 mt-0.5">
            Configure routines, target times, and behavioral intentions
          </p>
        </div>
        {habits.length < 20 && !showForm && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/35 transition-all self-start sm:self-auto"
          >
            <span>+</span> Create New Habit
          </motion.button>
        )}
      </motion.div>

      {/* ── Metrics Cards ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-3 gap-3"
      >
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">Total Active</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{habits.length}</span>
            <span className="text-xs text-slate-400 dark:text-white/40">/ 20 max</span>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/25 bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Build Routines</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{goodHabits.length}</span>
            <span className="text-xs text-emerald-600/70 dark:text-emerald-400/60 font-medium">positive</span>
          </div>
        </div>

        <div className="rounded-2xl border border-rose-500/25 bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest">Break Targets</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-rose-600 dark:text-rose-400">{badHabits.length}</span>
            <span className="text-xs text-rose-600/70 dark:text-rose-400/60 font-medium">avoided</span>
          </div>
        </div>
      </motion.div>

      {/* Error alert */}
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-xs text-red-500 dark:text-red-400 flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <div className="flex items-center gap-2 flex-shrink-0">
            {error.includes("Upgrade to Pro") && (
              <button
                onClick={() => setShowPaymentModal(true)}
                className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] shadow-sm transition-all"
              >
                Upgrade to Pro 🚀
              </button>
            )}
            <button onClick={() => setError("")} aria-label="Dismiss error" className="hover:opacity-80">✕</button>
          </div>
        </div>
      )}

      {/* ── Filter Tabs ── */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#121422] border border-slate-200 dark:border-white/[0.08] w-full sm:w-auto self-start">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            filter === "all"
              ? "bg-white dark:bg-[#1a1d33] text-indigo-600 dark:text-white shadow-sm"
              : "text-slate-500 dark:text-[#94a3b8] hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          All ({habits.length})
        </button>
        <button
          onClick={() => setFilter("good")}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            filter === "good"
              ? "bg-white dark:bg-green-500/20 text-emerald-600 dark:text-green-300 shadow-sm"
              : "text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Build ({goodHabits.length})
        </button>
        <button
          onClick={() => setFilter("bad")}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            filter === "bad"
              ? "bg-white dark:bg-red-500/20 text-rose-600 dark:text-red-300 shadow-sm"
              : "text-slate-500 dark:text-white/40 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Break ({badHabits.length})
        </button>
      </div>

      {/* ── Empty State ── */}
      {habits.length === 0 && !showForm && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-dashed border-slate-300 dark:border-white/[0.1] bg-white dark:bg-white/[0.02] p-12 text-center shadow-sm"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-3xl mx-auto mb-4">
            🎯
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No habits configured</h3>
          <p className="text-xs text-slate-500 dark:text-white/40 max-w-sm mx-auto mb-6">
            Track daily rituals you want to build, or patterns and temptations you want to eliminate.
          </p>
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/35 transition-all"
          >
            Create your first habit →
          </button>
        </motion.div>
      )}

      {/* ── Create / Edit Form Drawer ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="rounded-3xl border border-indigo-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 space-y-6 shadow-xl dark:shadow-none">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{editingHabit ? "✏️" : "✨"}</span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {editingHabit ? "Edit Habit Routine" : "Design New Habit"}
                  </h3>
                </div>
                <button
                  onClick={resetForm}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#1a1d33] text-slate-500 dark:text-white/60 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-[#232742] transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Habit Type (good / bad) */}
              {!editingHabit && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-2">
                    Habit Objective
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setHabitType("good")}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        habitType === "good"
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 ring-2 ring-emerald-500/20"
                          : "border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1a1d33] hover:bg-slate-50 dark:hover:bg-[#232742]"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                        <span>💪</span> Build Good Habit
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-[#94a3b8] mt-1">
                        A recurring routine you want to maintain daily
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setHabitType("bad")}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        habitType === "bad"
                          ? "border-rose-500 bg-rose-50 dark:bg-rose-500/10 ring-2 ring-rose-500/20"
                          : "border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1a1d33] hover:bg-slate-50 dark:hover:bg-[#232742]"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-rose-700 dark:text-rose-400 text-sm">
                        <span>🚫</span> Break Bad Habit
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-[#94a3b8] mt-1">
                        A distraction or trigger you want to resist
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* Habit Name */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-2">
                  Habit Name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={habitType === "good" ? "e.g., Morning 5km Run, Deep Work 90m..." : "e.g., Late Night Scrolling, Sugary Snacks..."}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  autoFocus
                />
              </div>

              {/* Category & Time of Day */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-2">
                    Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setCategory(c.value)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          category === c.value
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:border-indigo-500/40 dark:text-indigo-300"
                            : "border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-white/40 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                        }`}
                      >
                        {c.emoji} {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-2">
                    Time of Day
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {timeslots.map((ts) => (
                      <button
                        key={ts.value}
                        type="button"
                        onClick={() => setTargetTime(targetTime === ts.value ? null : ts.value)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          targetTime === ts.value
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:border-indigo-500/40 dark:text-indigo-300"
                            : "border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-white/40 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                        }`}
                      >
                        {ts.emoji} {ts.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Icon Selector */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-2">
                  Icon Avatar
                </label>
                <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto p-1">
                  {iconOptions.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setIcon(ic)}
                      className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border transition-all ${
                        icon === ic
                          ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-500/20 scale-110 shadow-sm"
                          : "border-slate-200 dark:border-white/[0.08] hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color Palette */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-2">
                  Accent Color
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform flex items-center justify-center text-white text-xs ${
                        color === c ? "scale-125 ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-[#08080f]" : "hover:scale-110"
                      }`}
                      style={{ background: c }}
                    >
                      {color === c && "✓"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-white/[0.05]">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-600 dark:text-white/60 hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!name.trim() || saving}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingHabit ? "Save Changes" : "Create Habit"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Habits Card List ── */}
      <div className="space-y-3">
        {displayedHabits.map((habit, index) => {
          const isGood = habit.habitType === "good";
          return (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className="group relative rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 sm:p-5 hover:border-slate-300 dark:hover:border-white/[0.15] transition-all shadow-sm dark:shadow-none"
            >
              <div className="flex items-center gap-4">
                {/* Icon box with glowing background */}
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 relative overflow-hidden"
                  style={{
                    backgroundColor: `${habit.color}15`,
                    borderColor: `${habit.color}35`,
                    borderWidth: "1px",
                  }}
                >
                  <span>{habit.icon || (isGood ? "💪" : "🚫")}</span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {habit.name}
                    </h3>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isGood
                          ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20"
                          : "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20"
                      }`}
                    >
                      {isGood ? "Build" : "Break"}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    <span className="text-xs text-slate-500 dark:text-white/40 capitalize flex items-center gap-1">
                      <span>🏷️</span> {habit.category}
                    </span>
                    {habit.targetTime && (
                      <span className="text-xs text-slate-500 dark:text-white/40 capitalize flex items-center gap-1">
                        <span>⏰</span> {habit.targetTime}
                      </span>
                    )}
                    <span className="text-xs text-slate-400 dark:text-white/25">
                      Daily frequency
                    </span>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => startEdit(habit)}
                    title="Edit habit details"
                    className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 dark:text-white/40 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => setDeletingHabitId(habit.id)}
                    title="Archive habit"
                    className="p-2 rounded-xl text-slate-400 hover:text-red-500 dark:text-white/40 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Archive Confirmation Modal ── */}
      <AnimatePresence>
        {deletingHabitId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl border border-slate-200 dark:border-red-500/20 bg-white dark:bg-[#0f101d] p-6 text-center space-y-4 shadow-2xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-xl mx-auto">
                🗑️
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Archive this habit?</h3>
                <p className="text-xs text-slate-500 dark:text-white/40 mt-1 leading-relaxed">
                  This habit will be hidden from daily tracking, but your history, correlations, and streak data remain safely preserved.
                </p>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setDeletingHabitId(null)}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-600 dark:text-white/50 hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleArchive(deletingHabitId)}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white transition-all disabled:opacity-50"
                >
                  {saving ? "Archiving..." : "Yes, archive"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Curated Habit Templates ── */}
      <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08]">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Science-Backed Habit Packs</h2>
          <p className="text-xs text-slate-500 dark:text-white/40 mt-0.5">
            One-click add proven routines curated from behavioral science
          </p>
        </div>
        <HabitTemplates
          onAddHabit={async (template) => {
            const validCategories = ["health", "learning", "productivity", "mindfulness", "other"];
            const mappedCategory = validCategories.includes(template.category) ? template.category : "health";
            const res = await fetch("/api/habits", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: template.name,
                habitType: "good",
                category: mappedCategory,
                color: template.color,
                icon: template.emoji,
                frequency: template.frequency === "daily" ? "daily" : "weekdays",
              }),
            });
            const json = await res.json();
            if (json.success) {
              setHabits((prev) => [...prev, json.data]);
              return { success: true };
            }
            if (json.requiresUpgrade) {
              setShowPaymentModal(true);
            }
            setError(json.error || "Failed to add habit");
            return { success: false, error: json.error };
          }}
        />
      </div>

      {/* ── Razorpay Payment Modal ── */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={() => {
          fetchHabits();
        }}
      />
    </div>
  );
}
