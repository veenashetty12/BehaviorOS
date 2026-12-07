"use client";

import { useState } from "react";
import useSWR from "swr";
import { motion, AnimatePresence } from "framer-motion";

interface HabitTemplate {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description: string;
  frequency: "daily" | "weekly";
  targetDays: number[];
  defaultTime?: string;
  category: string;
  tags: string[];
  science: string;
}

interface TemplatePack {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  habits: HabitTemplate[];
}

interface AddHabitResult {
  success: boolean;
  error?: string;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface HabitTemplatesProps {
  onAddHabit?: (template: HabitTemplate) => Promise<AddHabitResult>;
}

export function HabitTemplates({ onAddHabit }: HabitTemplatesProps) {
  const [selectedPack, setSelectedPack] = useState<string | null>(null);
  const [adding, setAdding] = useState<Set<string>>(new Set());
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);

  const { data, isLoading } = useSWR<{ data: { packs: TemplatePack[] } }>(
    "/api/habits/templates",
    fetcher,
    { revalidateOnFocus: false }
  );

  const packs = data?.data?.packs ?? [];
  const activePacks = selectedPack ? packs.filter((p) => p.id === selectedPack) : packs;

  const handleAdd = async (template: HabitTemplate) => {
    if (!onAddHabit || adding.has(template.id)) return;
    setAdding((prev) => new Set([...prev, template.id]));
    try {
      const result = await onAddHabit(template);
      if (result.success) {
        setAdded((prev) => new Set([...prev, template.id]));
      }
    } finally {
      setAdding((prev) => {
        const next = new Set(prev);
        next.delete(template.id);
        return next;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 rounded-xl bg-slate-200 dark:bg-white/[0.06]" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-100 dark:bg-white/[0.04]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Pack filter */}
      <div className="flex flex-wrap gap-2">
        <FilterButton label="All Packs" active={selectedPack === null} onClick={() => setSelectedPack(null)} />
        {packs.map((pack) => (
          <FilterButton
            key={pack.id}
            label={`${pack.icon} ${pack.name}`}
            active={selectedPack === pack.id}
            onClick={() => setSelectedPack(pack.id === selectedPack ? null : pack.id)}
          />
        ))}
      </div>

      {/* Packs */}
      <AnimatePresence mode="sync">
        {activePacks.map((pack) => (
          <motion.div
            key={pack.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] overflow-hidden shadow-sm dark:shadow-none"
          >
            {/* Pack header */}
            <button
              onClick={() => setExpanded(expanded === pack.id ? null : pack.id)}
              className="w-full text-left p-5 flex items-center gap-4 hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 border"
                style={{ backgroundColor: `${pack.color}18`, borderColor: `${pack.color}35` }}
              >
                {pack.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-900 dark:text-white text-sm">{pack.name}</div>
                <div className="text-xs text-slate-500 dark:text-[#94a3b8] mt-0.5 truncate">{pack.description}</div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-[#1a1d33] px-2.5 py-1 rounded-full">
                  {pack.habits.length} habits
                </span>
                <span
                  className="text-slate-400 dark:text-white/40 transition-transform duration-200 text-sm"
                  style={{ transform: expanded === pack.id ? "rotate(180deg)" : "none" }}
                >
                  ▾
                </span>
              </div>
            </button>

            {/* Habits list */}
            <AnimatePresence>
              {expanded === pack.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden border-t border-slate-100 dark:border-white/[0.06]"
                >
                  <div className="p-4 space-y-2.5 bg-slate-50/50 dark:bg-[#0d0f1a]/60">
                    {pack.habits.map((habit) => (
                      <TemplateRow
                        key={habit.id}
                        habit={habit}
                        isAdding={adding.has(habit.id)}
                        isAdded={added.has(habit.id)}
                        onAdd={() => handleAdd(habit)}
                        canAdd={!!onAddHabit}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function TemplateRow({
  habit,
  isAdding,
  isAdded,
  onAdd,
  canAdd,
}: {
  habit: HabitTemplate;
  isAdding: boolean;
  isAdded: boolean;
  onAdd: () => void;
  canAdd: boolean;
}) {
  const [showScience, setShowScience] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-3.5 shadow-xs dark:shadow-none">
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0 border"
          style={{ backgroundColor: `${habit.color}18`, borderColor: `${habit.color}35` }}
        >
          {habit.emoji}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-slate-900 dark:text-white">{habit.name}</span>
            <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#1a1d33] px-2 py-0.5 rounded-full">
              {habit.frequency === "daily" ? "Daily" : `${habit.targetDays.length}×/week`}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">{habit.description}</p>

          {showScience && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xs text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/20 rounded-xl px-3 py-2 mt-2 leading-relaxed"
            >
              🔬 {habit.science}
            </motion.p>
          )}

          <button
            onClick={() => setShowScience((v) => !v)}
            className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors mt-1.5"
          >
            {showScience ? "Hide science ↑" : "Why it works ↓"}
          </button>
        </div>

        {canAdd && (
          <button
            onClick={onAdd}
            disabled={isAdding || isAdded}
            className={`flex-shrink-0 text-xs font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
              isAdded
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 cursor-default"
                : "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-sm shadow-indigo-600/20 disabled:opacity-50"
            }`}
          >
            {isAdded ? "✓ Added" : isAdding ? "Adding…" : "+ Add"}
          </button>
        )}
      </div>
    </div>
  );
}

function FilterButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-xs font-semibold px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
        active
          ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-600/25"
          : "bg-white dark:bg-[#121422] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08] hover:bg-slate-50 dark:hover:bg-[#1a1d33]"
      }`}
    >
      {label}
    </button>
  );
}
