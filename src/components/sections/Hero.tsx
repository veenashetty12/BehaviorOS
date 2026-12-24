"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useDeviceCapability } from "@/lib/hooks/useDeviceCapability";
import Icon3D, { type Icon3DVariant } from "@/components/ui/Icon3D";

const NeuralScene = dynamic(() => import("@/components/3d/NeuralScene"), {
  ssr: false,
  loading: () => null,
});

const sentence = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.065, delayChildren: 0.25 },
  },
};

const wordAnim = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const } },
};

// Floating 3D stat chip inspired by 3dicons.co + Supahero
function StatChip3D({
  icon,
  variant,
  title,
  subtitle,
  className,
  delay,
}: {
  icon: React.ReactNode;
  variant: Icon3DVariant;
  title: string;
  subtitle: string;
  className: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }}
      className={`absolute hidden lg:flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-white/85 dark:bg-[#111322]/80 border border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-xl shadow-indigo-950/10 dark:shadow-black/40 ${className}`}
      style={{ animation: `float ${4.5 + delay}s ease-in-out infinite ${delay}s` }}
    >
      <Icon3D variant={variant} size="sm">
        {icon}
      </Icon3D>
      <div className="text-left">
        <div className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
          {title}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-white/45 leading-tight mt-0.5">
          {subtitle}
        </div>
      </div>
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

  const sceneOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);
  const sceneScale = useTransform(scrollYProgress, [0, 0.55], [1, 0.86]);
  const textY = useTransform(scrollYProgress, [0, 0.45], [0, -56]);
  const telemetryY = useTransform(scrollYProgress, [0, 0.5], [0, -28]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-16 pb-20"
    >
      {/* Multi-layer ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[760px] rounded-full animate-orb-drift"
          style={{
            background:
              "radial-gradient(circle, rgba(99,102,241,0.14) 0%, rgba(124,58,237,0.08) 40%, transparent 70%)",
          }}
        />
        <div
          className="absolute top-1/2 left-1/4 w-[420px] h-[420px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(168,85,247,0.09) 0%, transparent 70%)",
            animation: "orb-drift 16s ease-in-out infinite reverse",
          }}
        />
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

      {/* Scroll-driven 3D Neural Scene */}
      <motion.div
        style={{ opacity: sceneOpacity, scale: sceneScale }}
        className="absolute inset-0 pointer-events-none"
      >
        <NeuralScene canRender3D={canRender3D} />
      </motion.div>

      {/* Tactile 3D Floating Chips */}
      <StatChip3D
        variant="amber"
        title="82-day streak"
        subtitle="Peak consistency"
        className="left-6 xl:left-14 top-[34%]"
        delay={1.1}
        icon={
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
            <path d="M13.5 2.25L6 13.5h5.25L10.5 21.75 18 10.5h-5.25L13.5 2.25z" />
          </svg>
        }
      />
      <StatChip3D
        variant="emerald"
        title="Sleep → Focus"
        subtitle="r = 0.74 (p < 0.01)"
        className="right-6 xl:right-14 top-[38%]"
        delay={1.35}
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l6-6 4 4 8-8" />
          </svg>
        }
      />
      <StatChip3D
        variant="violet"
        title="Failure Risk: 18%"
        subtitle="Low risk · 7.8h sleep"
        className="left-10 xl:left-24 bottom-[22%]"
        delay={1.6}
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3m9-9h-3M6 12H3m15.364 6.364l-2.121-2.121M8.757 8.757L6.636 6.636m11.728 0l-2.121 2.121M8.757 15.243l-2.121 2.121" />
          </svg>
        }
      />

      {/* Supahero Text Content */}
      <motion.div
        style={{ y: textY }}
        className="relative z-10 text-center px-6 max-w-4xl mx-auto pt-20"
      >
        {/* Status pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 mb-8 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-700 dark:text-indigo-300 text-xs font-medium glow-ring backdrop-blur-md"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
          </span>
          Behavior Intelligence Platform · Statistical Engine v2
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={sentence}
          initial="hidden"
          animate="visible"
          className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.04] mb-6 text-slate-900 dark:text-white"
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
          transition={{ delay: 0.7, duration: 0.55 }}
          className="text-base md:text-lg text-slate-600 dark:text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed font-normal"
        >
          BehaviorOS correlates your sleep, energy, and mood to uncover the hidden
          patterns behind your habits — then predicts failure before it happens.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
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
            className="group w-full sm:w-auto px-8 py-3.5 bg-white/80 hover:bg-white text-slate-800 border border-slate-200 dark:bg-white/5 dark:hover:bg-white/10 dark:text-white dark:border-white/12 dark:hover:border-white/25 rounded-xl font-semibold text-base transition-all duration-300 hover:-translate-y-0.5 shadow-xs dark:shadow-none backdrop-blur-md"
          >
            Try live risk simulator
          </a>
        </motion.div>

        {/* Supahero live telemetry preview strip */}
        <motion.div
          style={{ y: telemetryY }}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.6 }}
          className="mt-10 mx-auto max-w-xl rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-white/[0.03] backdrop-blur-xl px-5 py-3.5 shadow-lg shadow-slate-900/5 dark:shadow-black/30"
        >
          <div className="grid grid-cols-3 divide-x divide-slate-200/80 dark:divide-white/10 text-center">
            <div className="px-2">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-white/35 font-semibold">
                Check-in
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                &lt; 60 sec
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-white/35 font-semibold">
                Confidence
              </div>
              <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                p &lt; 0.05
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-white/35 font-semibold">
                Joined by
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                2,400+ builders
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-[11px] text-slate-400 dark:text-white/25 tracking-widest uppercase font-semibold">
          Scroll
        </span>
        <div className="relative w-px h-9 bg-gradient-to-b from-indigo-500/50 to-transparent">
          <div className="absolute top-0 w-px h-4 bg-indigo-500 animate-bounce" />
        </div>
      </motion.div>
    </section>
  );
}
