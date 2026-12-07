"use client";

interface StatsRowProps {
  completed: number;
  total: number;
  weeklyRate: number;
  streak: number;
}

const cards = (p: StatsRowProps) => [
  {
    label: "Today",
    value: `${p.completed}/${p.total}`,
    sub: "habits done",
    icon: "✅",
    color: "indigo",
  },
  {
    label: "Weekly",
    value: `${p.weeklyRate}%`,
    sub: "completion",
    icon: "📊",
    color: "violet",
  },
  {
    label: "Streak",
    value: `${p.streak}d`,
    sub: "keep going",
    icon: "🔥",
    color: "amber",
  },
];

export default function StatsRow(props: StatsRowProps) {
  return (
    <>
      {cards(props).map((c) => (
        <div
          key={c.label}
          className="rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#121422] p-4 flex flex-col justify-between min-h-[100px] shadow-sm dark:shadow-none"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-wide">{c.label}</span>
            <span className="text-base">{c.icon}</span>
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{c.value}</p>
            <p className="text-[11px] text-slate-500 dark:text-white/40 mt-0.5">{c.sub}</p>
          </div>
        </div>
      ))}
    </>
  );
}
