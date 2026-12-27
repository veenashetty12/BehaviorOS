"use client";

const items = [
  "🔗 Sleep ≥ 7.5h → +28% coding completion",
  "📊 Pearson r = 0.78 (p < 0.01) statistical engine",
  "⚡ 4-factor tomorrow failure risk prediction",
  "🔥 Comeback mode recovers broken streaks",
  "🕐 Time-of-day peak performance windows",
  "🧩 Habit stacking lift & co-occurrence",
  "🗓️ 365-day consistency heatmap",
  "📋 Weekly Sunday behavioral digest",
];

export default function MarqueeStrip() {
  return (
    <div className="border-y border-slate-200 dark:border-white/5 bg-slate-100/70 dark:bg-white/[0.015] py-3.5 overflow-hidden select-none">
      <div className="flex whitespace-nowrap animate-marquee">
        {[...items, ...items].map((item, i) => (
          <span
            key={i}
            className="mx-8 text-xs font-medium text-slate-600 dark:text-white/45 tracking-wide flex items-center gap-2 shrink-0"
          >
            {item}
            <span className="text-slate-300 dark:text-white/15 ml-4">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
