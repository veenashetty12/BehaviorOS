"use client";

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface Props {
  trends: { date: string; energy: number; sleep: number; completionRate: number | null }[];
  sleepVsCompletion: { range: string; avgCompletion: number; days: number }[];
}

export default function AnalyticsCharts({ trends }: Props) {
  const chartData = trends.slice(-14).map(t => ({
    date: new Date(t.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    energy: t.energy,
    sleep: t.sleep,
    completion: t.completionRate ?? 0,
  }));

  return (
    <div className="space-y-6">
      {/* Energy + Sleep line chart */}
      <div className="h-48 sm:h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} domain={[0, 10]} />
            <Tooltip
              contentStyle={{ background: "#121422", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, fontSize: 12, boxShadow: "0 10px 25px -5px rgba(0,0,0,0.5)" }}
              labelStyle={{ color: "#f8fafc", fontWeight: 600 }}
              itemStyle={{ color: "#cbd5e1" }}
            />
            <Area type="monotone" dataKey="energy" stroke="#a855f7" fill="url(#energyGrad)" strokeWidth={2} name="Energy" dot={false} />
            <Area type="monotone" dataKey="sleep" stroke="#6366f1" fill="url(#sleepGrad)" strokeWidth={2} name="Sleep (h)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6">
        <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#94a3b8] font-medium">
          <span className="w-3 h-1 rounded bg-purple-500 inline-block" /> Energy
        </span>
        <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#94a3b8] font-medium">
          <span className="w-3 h-1 rounded bg-indigo-500 inline-block" /> Sleep
        </span>
      </div>
    </div>
  );
}
