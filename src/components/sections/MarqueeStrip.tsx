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
    <div className="relative py-4 sm:py-5 border-y border-white/5 overflow-hidden">
      {/* Fade masks */}
      <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-r from-[#08080f] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-24 bg-gradient-to-l from-[#08080f] to-transparent z-10 pointer-events-none" />

      {/* Scrolling track — faster on mobile via style override */}
      <div
        className="flex gap-6 sm:gap-8 animate-marquee whitespace-nowrap"
        style={{ animationDuration: "var(--marquee-speed, 35s)" }}
      >
        <style>{`
          @media (max-width: 640px) {
            :root { --marquee-speed: 22s; }
          }
        `}</style>
        {[...insights, ...insights].map((text, i) => (
          <div key={i} className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
            <span className="w-1 h-1 rounded-full bg-indigo-400/70" />
            <span className="text-[11px] sm:text-xs text-white/35 font-medium">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
