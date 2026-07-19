"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";

const NeuralScene = dynamic(() => import("@/components/3d/NeuralScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-3 h-3 rounded-full bg-indigo-500 animate-ping" />
    </div>
  ),
});

const sentence = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.3 },
  },
};

const wordAnim = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
};

// Floating stat chip component — desktop only
function StatChip({
  emoji,
  text,
  className,
  delay,
}: {
  emoji: string;
  text: string;
  className: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute hidden lg:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm text-xs font-medium text-white/70 ${className}`}
      style={{ animation: `float ${4 + delay}s ease-in-out infinite ${delay}s` }}
    >
      <span>{emoji}</span>
      <span>{text}</span>
    </motion.div>
  );
}

// Mobile-only horizontal stats strip
function MobileStatsStrip() {
  const stats = [
    { emoji: "🔥", label: "82-day streak", color: "text-orange-400" },
    { emoji: "⚡", label: "+15 pts today", color: "text-indigo-400" },
    { emoji: "🧠", label: "AI insight ready", color: "text-violet-400" },
    { emoji: "📈", label: "82% accuracy", color: "text-emerald-400" },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.0, duration: 0.5 }}
      className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 mt-6 mb-2 scrollbar-hide"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {stats.map((s, i) => (
        <div
          key={i}
          className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-white/65"
        >
          <span>{s.emoji}</span>
          <span className={s.color}>{s.label}</span>
        </div>
      ))}
    </motion.div>
  );
}

export default function Hero() {
  const { canRender3D, isMobile } = useDeviceCapability();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const sceneOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const sceneScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.85]);
  const textY = useTransform(scrollYProgress, [0, 0.4], [0, -50]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Multi-layer ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Main orb — drifts slowly */}
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full animate-orb-drift"
          style={{
            background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, rgba(124,58,237,0.07) 40%, transparent 70%)",
          }}
        />
        {/* Secondary orb */}
        <div
          className="absolute top-1/2 left-1/4 w-[400px] h-[400px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)",
            animation: "orb-drift 16s ease-in-out infinite reverse",
          }}
        />
        {/* Grid lines overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(99,102,241,1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)
            `,
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      {/* 3D Scene layer — desktop only, never loads on mobile */}
      {!isMobile && (
        <motion.div
          style={{ opacity: sceneOpacity, scale: sceneScale }}
          className="absolute inset-0 pointer-events-none"
        >
          <NeuralScene canRender3D={canRender3D} />
        </motion.div>
      )}

      {/* Floating stat chips */}
      <StatChip emoji="🔥" text="82 streak · Peak day" className="-left-4 top-[38%]" delay={1.2} />
      <StatChip emoji="⚡" text="+15 pts · Exercise done" className="-right-4 top-[42%]" delay={1.5} />
      <StatChip emoji="🧠" text="AI insight ready" className="left-8 bottom-[28%]" delay={1.8} />

      {/* Text content */}
      <motion.div
        style={{ y: textY }}
        className="relative z-10 text-center px-5 w-full max-w-2xl mx-auto pt-24 overflow-hidden"
      >
        {/* Beta badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-8 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-medium glow-ring"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-400" />
          </span>
          Behavior Intelligence Platform — Beta
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={sentence}
          initial="hidden"
          animate="visible"
          className="text-[1.7rem] sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.15] mb-6 w-full"
        >
          <motion.span variants={wordAnim}>Understand </motion.span>
          <motion.span variants={wordAnim} className="text-shimmer">
            why{" "}
          </motion.span>
          <motion.span variants={wordAnim}>you succeed.</motion.span>
          <br />
          <motion.span variants={wordAnim} className="text-white/50">
            Predict when you won&apos;t.
          </motion.span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.55 }}
          className="text-sm md:text-lg text-white/45 w-full mx-auto mb-10 leading-relaxed"
        >
          BehaviorOS correlates your sleep, energy, and mood to reveal the hidden
          patterns behind your habits — then predicts failure before it happens.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
        >
          <Link
            href="/sign-up"
            id="hero-primary-cta"
            className="btn-shimmer group w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl font-semibold text-base transition-all duration-300 shadow-xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:-translate-y-1 flex items-center justify-center touch-manipulation"
          >
            <span className="relative z-10">Start for free →</span>
          </Link>
          <a
            href="#demo"
            id="hero-secondary-cta"
            className="group w-full sm:w-auto min-h-[48px] px-8 py-3.5 bg-white/5 hover:bg-white/10 border border-white/12 hover:border-white/25 rounded-xl font-medium text-base transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center touch-manipulation"
          >
            See it in action
          </a>
        </motion.div>

        {/* Mobile stats strip */}
        <MobileStatsStrip />

        {/* Social proof micro-strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-8 flex flex-col items-center gap-3"
        >
          <div className="flex items-center gap-3">
            {/* Avatar stack */}
            <div className="flex -space-x-2">
              {["AK", "SR", "MJ", "PV", "KR"].map((initials, i) => (
                <div
                  key={i}
                  className="w-7 h-7 rounded-full border-2 border-[#08080f] flex items-center justify-center text-[9px] font-bold"
                  style={{
                    background: `hsl(${230 + i * 20}, 70%, 50%)`,
                  }}
                >
                  {initials}
                </div>
              ))}
            </div>
            <span className="text-xs text-white/40">
              Joined by <span className="text-white/70 font-semibold">2,400+</span> students &amp; engineers
            </span>
          </div>
          <p className="text-xs text-white/20">No credit card required · Free forever plan available</p>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-white/20 tracking-widest uppercase">Scroll</span>
        <div className="relative w-px h-10 bg-gradient-to-b from-indigo-400/50 to-transparent">
          <div className="absolute top-0 w-px h-4 bg-indigo-400 animate-bounce" />
        </div>
      </motion.div>
    </section>
  );
}
