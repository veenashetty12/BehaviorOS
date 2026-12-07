"use client";

import { motion } from "framer-motion";

const insights = [
  "Sleep < 6h → 3× more habit failures",
  "Exercise done → 82% coding success rate",
  "Monday is 2× harder than Friday",
  "Low energy = poor focus window",
  "Mood predicts completion 68% accuracy",
  "Night owls fail morning habits 3× more",
  "Stress reduces reading habit by 71%",
  "Streak > 7 days → 4× habit retention",
  "Weekend habits decay fastest",
  "AI report improves Week 4 consistency",
];

export default function MarqueeStrip() {
  return (
    <div className="relative py-5 border-y border-slate-200 dark:border-white/5 overflow-hidden">
      {/* Fade masks */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-slate-50 dark:from-[#090a12] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-slate-50 dark:from-[#090a12] to-transparent z-10 pointer-events-none" />

      {/* Scrolling track */}
      <div className="flex gap-8 animate-marquee whitespace-nowrap">
        {[...insights, ...insights].map((text, i) => (
          <div key={i} className="flex items-center gap-3 flex-shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            <span className="text-xs text-slate-600 dark:text-white/40 font-medium">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
