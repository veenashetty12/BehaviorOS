"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface HabitBrief {
  id: string;
  name: string;
  icon: string | null;
  color: string;
  category?: string;
  isArchived?: boolean;
}

interface GoalHabit {
  id: string;
  habit: HabitBrief;
}

interface Goal {
  id: string;
  title: string;
  description: string | null;
  targetDate: string | null;
  status: "active" | "completed" | "abandoned";
  outcomeMetric: string | null;
  createdAt: string;
  goalHabits: GoalHabit[];
}

function getDaysRemaining(targetDateStr: string | null): { text: string; urgent: boolean } | null {
  if (!targetDateStr) return null;
  const target = new Date(targetDateStr);
  const now = new Date();
  const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { text: "Past due", urgent: true };
  if (diffDays === 0) return { text: "Due today", urgent: true };
  if (diffDays === 1) return { text: "1 day left", urgent: true };
  if (diffDays <= 7) return { text: `${diffDays} days left`, urgent: true };
  return { text: `${diffDays} days remaining`, urgent: false };
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [userHabits, setUserHabits] = useState<HabitBrief[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<"active" | "completed" | "abandoned">("active");

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [outcomeMetric, setOutcomeMetric] = useState("");
  const [selectedHabitIds, setSelectedHabitIds] = useState<string[]>([]);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);

  const fetchGoalsAndHabits = useCallback(async () => {
    try {
      const [goalsRes, habitsRes] = await Promise.all([
        fetch("/api/goals"),
        fetch("/api/habits"),
      ]);
      const [goalsJson, habitsJson] = await Promise.all([
        goalsRes.json(),
        habitsRes.json(),
      ]);

      if (goalsJson.success) setGoals(goalsJson.data);
      if (habitsJson.success) setUserHabits(habitsJson.data);
      setError("");
    } catch {
      setError("Failed to load goals");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGoalsAndHabits();
  }, [fetchGoalsAndHabits]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setTargetDate("");
    setOutcomeMetric("");
    setSelectedHabitIds([]);
    setEditingGoalId(null);
    setShowForm(false);
  };

  const startEdit = (goal: Goal) => {
    setEditingGoalId(goal.id);
    setTitle(goal.title);
    setDescription(goal.description || "");
    setTargetDate(goal.targetDate ? goal.targetDate.split("T")[0] : "");
    setOutcomeMetric(goal.outcomeMetric || "");
    setSelectedHabitIds(goal.goalHabits.map((gh) => gh.habit.id));
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);

    try {
      if (editingGoalId) {
        const res = await fetch(`/api/goals/${editingGoalId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || null,
            targetDate: targetDate || null,
            outcomeMetric: outcomeMetric.trim() || null,
            habitIds: selectedHabitIds,
          }),
        });
        const json = await res.json();
        if (json.success) {
          setGoals((prev) => prev.map((g) => (g.id === editingGoalId ? json.data : g)));
          resetForm();
        } else {
          setError(json.error || "Failed to update goal");
        }
      } else {
        const res = await fetch("/api/goals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || undefined,
            targetDate: targetDate || undefined,
            outcomeMetric: outcomeMetric.trim() || undefined,
            habitIds: selectedHabitIds,
          }),
        });
        const json = await res.json();
        if (json.success) {
          setGoals((prev) => [json.data, ...prev]);
          resetForm();
        } else {
          setError(json.error || "Failed to create goal");
        }
      }
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: "active" | "completed" | "abandoned") => {
    try {
      const res = await fetch(`/api/goals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (json.success) {
        setGoals((prev) => prev.map((g) => (g.id === id ? json.data : g)));
      }
    } catch {
      setError("Failed to update status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this goal?")) return;
    try {
      const res = await fetch(`/api/goals/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setGoals((prev) => prev.filter((g) => g.id !== id));
      }
    } catch {
      setError("Failed to delete goal");
    }
  };

  const toggleHabitSelection = (id: string) => {
    setSelectedHabitIds((prev) =>
      prev.includes(id) ? prev.filter((hId) => hId !== id) : [...prev, id]
    );
  };

  const activeGoals = goals.filter((g) => g.status === "active");
  const completedGoals = goals.filter((g) => g.status === "completed");
  const abandonedGoals = goals.filter((g) => g.status === "abandoned");
  const filteredGoals = goals.filter((g) => g.status === activeTab);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-44 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-xl" />
        <div className="grid grid-cols-3 gap-3">
          <div className="h-20 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
          <div className="h-20 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
          <div className="h-20 animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
        </div>
        <div className="h-32 w-full animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
        <div className="h-32 w-full animate-pulse bg-slate-200 dark:bg-white/[0.06] rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">Long-term Goals</h1>
          <p className="text-sm text-slate-500 dark:text-white/40 mt-0.5">
            Connect high-level objectives with your daily recurring habits
          </p>
        </div>
        {!showForm && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition-all self-start sm:self-auto"
          >
            <span>+</span> Create New Goal
          </motion.button>
        )}
      </motion.div>

      {/* ── Metric Summary Tiles ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-3 gap-3"
      >
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">Active Goals</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{activeGoals.length}</span>
            <span className="text-xs text-slate-400 dark:text-white/40">in progress</span>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/25 bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Achieved</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{completedGoals.length}</span>
            <span className="text-xs text-emerald-600/70 dark:text-emerald-400/60 font-medium">completed</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-4 shadow-sm dark:shadow-none">
          <p className="text-[10px] font-bold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest">Paused / Archived</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-black text-slate-500 dark:text-white/50">{abandonedGoals.length}</span>
            <span className="text-xs text-slate-400 dark:text-white/40">shelved</span>
          </div>
        </div>
      </motion.div>

      {/* Error alert */}
      {error && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-xs text-red-500 dark:text-red-400 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError("")} className="hover:opacity-80">✕</button>
        </div>
      )}

      {/* ── Status Tabs ── */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#121422] border border-slate-200 dark:border-white/[0.08] w-full sm:w-auto self-start">
        {(["active", "completed", "abandoned"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
              activeTab === tab
                ? "bg-white dark:bg-[#1a1d33] text-indigo-700 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-[#94a3b8] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {tab === "active" ? "Active" : tab === "completed" ? "Completed" : "Archived"} (
            {tab === "active" ? activeGoals.length : tab === "completed" ? completedGoals.length : abandonedGoals.length})
          </button>
        ))}
      </div>

      {/* ── Goal Creation/Edit Drawer ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="rounded-3xl border border-indigo-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 space-y-5 shadow-xl dark:shadow-none">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{editingGoalId ? "✏️" : "🎯"}</span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {editingGoalId ? "Edit Goal" : "Set New Milestone Goal"}
                  </h3>
                </div>
                <button
                  onClick={resetForm}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#1a1d33] text-slate-500 dark:text-white/60 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-[#232742] transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Title */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-1.5">
                  Goal Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Run a Half-Marathon, Ship Beta Product, Read 12 Books..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  autoFocus
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-1.5">
                  Description / Strategy (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is the motive or strategy for this goal?"
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Target Date & Metric */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-1.5">
                    Target Completion Date
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-xs focus:border-indigo-500 focus:outline-none cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide block mb-1.5">
                    Target Outcome Metric
                  </label>
                  <input
                    value={outcomeMetric}
                    onChange={(e) => setOutcomeMetric(e.target.value)}
                    placeholder="e.g., 21.1 km, 80 wpm, 15 chapters"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white text-xs focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Link Habits */}
              {userHabits.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-slate-500 dark:text-white/40 uppercase tracking-wide">
                      Link Supporting Daily Habits ({selectedHabitIds.length} connected)
                    </label>
                    <span className="text-[11px] text-slate-400 dark:text-white/30">Click to connect/disconnect</span>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1">
                    {userHabits.map((habit) => {
                      const isSelected = selectedHabitIds.includes(habit.id);
                      return (
                        <button
                          key={habit.id}
                          type="button"
                          onClick={() => toggleHabitSelection(habit.id)}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                            isSelected
                              ? "bg-indigo-50 dark:bg-indigo-500/20 border-indigo-600 dark:border-indigo-500 text-indigo-700 dark:text-indigo-300 shadow-sm"
                              : "bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-white/40 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                          }`}
                        >
                          <span>{habit.icon || "📌"}</span>
                          <span>{habit.name}</span>
                          {isSelected ? <span className="font-bold">✓</span> : <span className="opacity-40">+</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Form buttons */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-white/[0.05]">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-600 dark:text-white/60 hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={!title.trim() || saving}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingGoalId ? "Save Changes" : "Set Goal"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Empty State ── */}
      {filteredGoals.length === 0 && !showForm && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-dashed border-slate-300 dark:border-white/[0.1] bg-white dark:bg-white/[0.02] p-12 text-center shadow-sm"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-3xl mx-auto mb-4">
            🚀
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            No {activeTab} goals found
          </h3>
          <p className="text-xs text-slate-500 dark:text-white/40 max-w-sm mx-auto mb-6">
            {activeTab === "active"
              ? "Set a long-term milestone and connect your daily habits to keep your routines aligned with your ambitions."
              : `You have no ${activeTab} goals right now.`}
          </p>
          {activeTab === "active" && (
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/35 transition-all"
            >
              Create your first goal →
            </button>
          )}
        </motion.div>
      )}

      {/* ── Goals Cards List ── */}
      <div className="space-y-4">
        {filteredGoals.map((goal, index) => {
          const daysInfo = getDaysRemaining(goal.targetDate);
          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="group relative rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 hover:border-slate-300 dark:hover:border-white/[0.15] transition-all shadow-sm dark:shadow-none"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {goal.title}
                    </h3>
                    {daysInfo && (
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          daysInfo.urgent
                            ? "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20"
                            : "bg-slate-100 dark:bg-[#1a1d33] text-slate-600 dark:text-[#94a3b8] border-slate-200 dark:border-white/[0.08]"
                        }`}
                      >
                        ⏳ {daysInfo.text}
                      </span>
                    )}
                    {goal.outcomeMetric && (
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25">
                        🎯 {goal.outcomeMetric}
                      </span>
                    )}
                  </div>

                  {goal.description && (
                    <p className="text-xs text-slate-500 dark:text-[#94a3b8] mt-1.5 leading-relaxed">
                      {goal.description}
                    </p>
                  )}

                  {/* Connected Habits Chips */}
                  {goal.goalHabits.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-[#94a3b8] uppercase tracking-widest mb-2">
                        Connected Daily Habits ({goal.goalHabits.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {goal.goalHabits.map((gh) => (
                          <div
                            key={gh.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#1a1d33] text-slate-700 dark:text-white/80"
                          >
                            <span>{gh.habit.icon || "📌"}</span>
                            <span>{gh.habit.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Status action controls */}
                <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                  {goal.status === "active" && (
                    <button
                      onClick={() => handleUpdateStatus(goal.id, "completed")}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 text-xs font-semibold transition-all flex items-center gap-1"
                    >
                      <span>✓</span> Mark Done
                    </button>
                  )}

                  {goal.status === "completed" && (
                    <button
                      onClick={() => handleUpdateStatus(goal.id, "active")}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 text-xs font-semibold transition-all"
                    >
                      Reopen
                    </button>
                  )}

                  {goal.status === "abandoned" && (
                    <button
                      onClick={() => handleUpdateStatus(goal.id, "active")}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-slate-700 dark:text-white/70 border border-slate-200 dark:border-white/[0.08] text-xs font-semibold transition-all"
                    >
                      Restore
                    </button>
                  )}

                  <button
                    onClick={() => startEdit(goal)}
                    title="Edit goal"
                    className="p-1.5 rounded-xl text-slate-400 hover:text-indigo-600 dark:text-white/40 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                  >
                    ✏️
                  </button>

                  <button
                    onClick={() => handleDelete(goal.id)}
                    title="Delete goal"
                    className="p-1.5 rounded-xl text-slate-400 hover:text-red-500 dark:text-white/40 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
