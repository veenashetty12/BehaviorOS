"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ThemeToggle from "@/components/ui/ThemeToggle";

interface AuthLayoutProps {
  children: React.ReactNode;
  mode: "sign-in" | "sign-up";
}

export default function AuthLayout({ children, mode }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#060608] text-slate-900 dark:text-white flex flex-col items-center justify-center overflow-hidden px-4 transition-colors duration-200">

      {/* Top bar controls */}
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle />
      </div>

      {/* ── Animated color orbs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-40 dark:opacity-100">
        <div
          className="absolute w-[600px] h-[600px] rounded-full"
          style={{
            top: "5%", left: "15%",
            background: "radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 65%)",
            animation: "orb-drift 18s ease-in-out infinite",
            filter: "blur(40px)",
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full"
          style={{
            top: "40%", right: "5%",
            background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 65%)",
            animation: "orb-drift 22s ease-in-out infinite reverse",
            filter: "blur(50px)",
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full"
          style={{
            bottom: "5%", left: "30%",
            background: "radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 65%)",
            animation: "orb-drift 14s ease-in-out infinite 3s",
            filter: "blur(60px)",
          }}
        />
        {/* Grain overlay */}
        <div
          className="absolute inset-0 opacity-[0.22] dark:opacity-[0.22]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
            backgroundSize: "180px",
            mixBlendMode: "overlay",
          }}
        />
      </div>

      {/* ── Logo ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 mb-8"
      >
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl bg-indigo-500/30 blur-md scale-125 group-hover:bg-indigo-400/40 transition-all duration-300" />
            <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center font-black text-xs shadow-lg shadow-indigo-600/30 text-white">
              B
            </div>
          </div>
          <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">
            Behavior<span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">OS</span>
          </span>
        </Link>
      </motion.div>

      {/* ── Heading ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="relative z-10 text-center mb-7"
      >
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1.5">
          {mode === "sign-in" ? "Good to see you." : "Let's begin."}
        </h1>
        <p className="text-sm text-slate-500 dark:text-white/40">
          {mode === "sign-in"
            ? "Sign in to your account."
            : "Create your free account."}
        </p>
      </motion.div>

      {/* ── Form ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-sm"
      >
        {children}
      </motion.div>

      {/* ── Switch mode ── */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        className="relative z-10 mt-6 text-xs text-slate-500 dark:text-white/40"
      >
        {mode === "sign-in" ? (
          <>No account?{" "}
            <Link href="/sign-up" className="text-indigo-600 dark:text-indigo-400 hover:underline transition-colors font-semibold">Sign up free</Link>
          </>
        ) : (
          <>Already signed up?{" "}
            <Link href="/sign-in" className="text-indigo-600 dark:text-indigo-400 hover:underline transition-colors font-semibold">Sign in</Link>
          </>
        )}
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="relative z-10 mt-2"
      >
        <Link href="/" className="text-[11px] text-slate-400 hover:text-slate-700 dark:text-white/25 dark:hover:text-white/50 transition-colors">
          ← Back to home
        </Link>
      </motion.div>
    </div>
  );
}
