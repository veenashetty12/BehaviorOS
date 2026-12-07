"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";

const NeuralScene = dynamic(() => import("@/components/3d/NeuralScene"), {
  ssr: false,
  loading: () => null,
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
};

// Floating stat chip component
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
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
      className={`absolute hidden lg:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 backdrop-blur-sm text-xs font-semibold text-slate-700 dark:text-white/80 shadow-md dark:shadow-none ${className}`}
      style={{ animation: `float ${4 + delay}s ease-in-out infinite ${delay}s` }}
    >
      <span>{emoji}</span>
      <span>{text}</span>
    </motion.div>
  );
}

export default function Hero() {
  const { canRender3D } = useDeviceCapability();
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

      {/* 3D Scene layer */}
      <motion.div
        style={{ opacity: sceneOpacity, scale: sceneScale }}
        className="absolute inset-0 pointer-events-none"
      >
        <NeuralScene canRender3D={canRender3D} />
      </motion.div>

      {/* Floating stat chips */}
      <StatChip emoji="🔥" text="82 streak · Peak day" className="-left-4 top-[38%]" delay={1.2} />
      <StatChip emoji="⚡" text="+15 pts · Exercise done" className="-right-4 top-[42%]" delay={1.5} />
      <StatChip emoji="🧠" text="AI insight ready" className="left-8 bottom-[28%]" delay={1.8} />

      {/* Text content */}
      <motion.div
        style={{ y: textY }}
        className="relative z-10 text-center px-6 max-w-4xl mx-auto pt-24"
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
          className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.05] mb-6"
        >
          <motion.span variants={wordAnim}>Understand </motion.span>
          <motion.span variants={wordAnim} className="text-shimmer">
            why{" "}
          </motion.span>
          <motion.span variants={wordAnim}>you succeed.</motion.span>
          <br />
          <motion.span variants={wordAnim} className="text-slate-500 dark:text-white/50">
            Predict when you won&apos;t.
          </motion.span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.55 }}
          className="text-base md:text-lg text-slate-600 dark:text-white/45 max-w-2xl mx-auto mb-10 leading-relaxed font-normal"
        >
          BehaviorOS correlates your sleep, energy, and mood to reveal the hidden
          patterns behind your habits — then predicts failure before it happens.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/sign-up"
            id="hero-primary-cta"
            className="btn-shimmer group w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-bold text-base transition-all duration-300 shadow-xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:-translate-y-1"
          >
            <span className="relative z-10">Start for free →</span>
          </Link>
          <a
            href="#demo"
            id="hero-secondary-cta"
            className="group w-full sm:w-auto px-8 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 dark:bg-white/5 dark:hover:bg-white/10 dark:text-white dark:border-white/12 dark:hover:border-white/25 rounded-xl font-semibold text-base transition-all duration-300 hover:-translate-y-0.5 shadow-xs dark:shadow-none"
          >
            See it in action
          </a>
        </motion.div>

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
                  className="w-7 h-7 rounded-full border-2 border-white dark:border-[#08080f] flex items-center justify-center text-[9px] font-bold text-white shadow-xs"
                  style={{
                    background: `hsl(${230 + i * 20}, 70%, 50%)`,
                  }}
                >
                  {initials}
                </div>
              ))}
            </div>
            <span className="text-xs text-slate-500 dark:text-white/40">
              Joined by <span className="text-slate-800 dark:text-white/70 font-bold">2,400+</span> students &amp; engineers
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-white/20">No credit card required · Free forever plan available</p>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-slate-400 dark:text-white/20 tracking-widest uppercase font-semibold">Scroll</span>
        <div className="relative w-px h-10 bg-gradient-to-b from-indigo-500/50 to-transparent">
          <div className="absolute top-0 w-px h-4 bg-indigo-500 animate-bounce" />
        </div>
      </motion.div>
    </section>
  );
}
