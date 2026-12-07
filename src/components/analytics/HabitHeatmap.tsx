"use client";

import { useMemo } from "react";
import useSWR from "swr";

interface HeatmapDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface HeatmapStats {
  totalActive: number;
  perfectDays: number;
  longestStreak: number;
  currentStreak: number;
  totalDays: number;
  completionRate: number;
}

interface HeatmapData {
  year: number;
  days: HeatmapDay[];
  habits: { id: string; name: string; color: string }[];
  stats: HeatmapStats;
}

const LEVEL_CLASSES: Record<number, string> = {
  0: "bg-slate-100 dark:bg-[#1a1d33]",
  1: "bg-indigo-200 dark:bg-indigo-950/90 border border-indigo-300/60 dark:border-indigo-700/40",
  2: "bg-indigo-400 dark:bg-indigo-700",
  3: "bg-indigo-500 dark:bg-indigo-500",
  4: "bg-gradient-to-br from-indigo-500 to-violet-500 shadow-xs shadow-indigo-500/30",
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface HabitHeatmapProps {
  timezone?: string;
  year?: number;
}

export function HabitHeatmap({ timezone = "UTC", year = new Date().getFullYear() }: HabitHeatmapProps) {
  const { data, isLoading } = useSWR<{ data: HeatmapData }>(
    `/api/analytics/heatmap?tz=${timezone}&year=${year}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  const { weeks, monthLabels } = useMemo(() => {
    const days = data?.data?.days ?? [];
    if (days.length === 0) return { weeks: [], monthLabels: [] };

    const firstDay = new Date(days[0].date);
    const startOffset = firstDay.getDay();
    const padded: (HeatmapDay | null)[] = [...Array(startOffset).fill(null), ...days];

    const weeksArr: (HeatmapDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      weeksArr.push(padded.slice(i, i + 7));
    }

    const labels: { label: string; weekIndex: number }[] = [];
    let lastMonth = -1;
    days.forEach((d) => {
      const m = new Date(d.date).getMonth();
      if (m !== lastMonth) {
        const dayIndex = days.indexOf(d) + startOffset;
        labels.push({ label: MONTH_NAMES[m], weekIndex: Math.floor(dayIndex / 7) });
        lastMonth = m;
      }
    });

    return { weeks: weeksArr, monthLabels: labels };
  }, [data]);

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 animate-pulse shadow-sm dark:shadow-none">
        <div className="h-5 w-48 rounded-lg bg-slate-200 dark:bg-white/[0.06] mb-4" />
        <div className="h-32 rounded-2xl bg-slate-100 dark:bg-white/[0.04]" />
      </div>
    );
  }

  const stats = data?.data?.stats;
  const days = data?.data?.days ?? [];

  if (days.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 text-center shadow-sm dark:shadow-none">
        <p className="text-slate-500 dark:text-[#94a3b8] text-sm">
          Start checking in daily to build your {year} activity heatmap!
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-5 sm:p-6 shadow-sm dark:shadow-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>🗓️</span> {year} Activity Heatmap
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#94a3b8] mt-0.5">
            {stats?.totalActive ?? 0} active days · {stats?.completionRate ?? 0}% consistency
          </p>
        </div>

        {/* Stats pills */}
        <div className="flex gap-2.5">
          <StatPill
            label="Streak"
            value={`${stats?.currentStreak ?? 0}d`}
            color="text-indigo-600 dark:text-indigo-400"
          />
          <StatPill
            label="Best"
            value={`${stats?.longestStreak ?? 0}d`}
            color="text-violet-600 dark:text-violet-400"
          />
          <StatPill
            label="Perfect"
            value={`${stats?.perfectDays ?? 0}`}
            color="text-emerald-600 dark:text-emerald-400"
          />
        </div>
      </div>

      {/* Heatmap grid */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-max">
          {/* Month labels */}
          <div className="flex mb-1.5 ml-8">
            {weeks.map((_, wi) => {
              const label = monthLabels.find((m) => m.weekIndex === wi);
              return (
                <div
                  key={wi}
                  className="w-[13px] mr-[3px] text-[10px] font-medium text-slate-400 dark:text-slate-500 leading-none"
                >
                  {label?.label ?? ""}
                </div>
              );
            })}
          </div>

          {/* Grid */}
          <div className="flex">
            {/* Day labels */}
            <div className="flex flex-col mr-1.5">
              {DAY_LABELS.map((label, i) => (
                <div
                  key={i}
                  className="h-[13px] mb-[3px] w-6 text-[10px] font-medium text-slate-400 dark:text-slate-500 leading-none flex items-center"
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Weeks */}
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col mr-[3px]">
                {week.map((day, di) => (
                  <Tooltip key={di} day={day}>
                    <div
                      className={`w-[13px] h-[13px] rounded-[3px] mb-[3px] transition-transform duration-150 ${
                        day
                          ? `${LEVEL_CLASSES[day.level]} hover:scale-125 hover:ring-2 hover:ring-indigo-400/60 cursor-pointer`
                          : "bg-transparent"
                      }`}
                    />
                  </Tooltip>
                ))}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-1.5 mt-3 ml-8">
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 mr-1">Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <div key={level} className={`w-[12px] h-[12px] rounded-[3px] ${LEVEL_CLASSES[level]}`} />
            ))}
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 ml-1">More</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatPill({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-[#1a1d33] border border-slate-200 dark:border-white/[0.08] px-3.5 py-2 text-center">
      <div className={`text-sm font-black ${color}`}>{value}</div>
      <div className="text-[10px] font-semibold text-slate-500 dark:text-[#94a3b8] mt-0.5 uppercase tracking-wider">
        {label}
      </div>
    </div>
  );
}

function Tooltip({ day, children }: { day: HeatmapDay | null; children: React.ReactNode }) {
  if (!day) return <>{children}</>;
  return (
    <div className="relative group">
      {children}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 hidden group-hover:block pointer-events-none">
        <div className="rounded-xl bg-slate-900 dark:bg-[#1a1d33] border border-slate-700 dark:border-white/15 px-2.5 py-1.5 text-[11px] text-white whitespace-nowrap shadow-xl">
          <div className="font-semibold">{day.date}</div>
          <div className="text-slate-300">
            {day.count} habit{day.count !== 1 ? "s" : ""} completed
          </div>
        </div>
      </div>
    </div>
  );
}
