"use client";

import dynamic from "next/dynamic";
import Navbar from "@/components/layout/Navbar";

const Hero = dynamic(() => import("@/components/sections/Hero"), { ssr: false });
import MarqueeStrip from "@/components/sections/MarqueeStrip";
import HowItWorks from "@/components/sections/HowItWorks";
import BentoGrid from "@/components/sections/BentoGrid";
import Testimonials from "@/components/sections/Testimonials";
import Pricing from "@/components/sections/Pricing";
import Link from "next/link";
import { motion } from "framer-motion";

const CustomCursor = dynamic(() => import("@/components/ui/CustomCursor"), { ssr: false });
const Simulator = dynamic(() => import("@/components/sections/Simulator"), { ssr: false });
const ScrollProgressBar = dynamic(() => import("@/components/ui/ScrollProgressBar"), { ssr: false });

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#090a12] text-slate-900 dark:text-[#f8fafc] overflow-x-hidden transition-colors duration-200">
      {/* Grain texture overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-[1] opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      <ScrollProgressBar />
      <CustomCursor />
      <Navbar />
      <Hero />
      <MarqueeStrip />
      <HowItWorks />
      <Simulator />
      <BentoGrid />
      <Testimonials />
      <Pricing />

      {/* Final CTA — CTA Gallery inspired conversion card */}
      <section className="relative px-6 py-32 overflow-hidden border-t border-slate-200/70 dark:border-white/5">
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 80% 60% at 50% 50%, rgba(99,102,241,0.14) 0%, transparent 60%),
                radial-gradient(ellipse 40% 40% at 20% 80%, rgba(124,58,237,0.08) 0%, transparent 50%),
                radial-gradient(ellipse 40% 40% at 80% 20%, rgba(168,85,247,0.06) 0%, transparent 50%)
              `,
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(99,102,241,1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)
              `,
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-4xl mx-auto rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-white/[0.03] backdrop-blur-2xl p-8 sm:p-12 md:p-14 text-center shadow-2xl shadow-indigo-950/10 dark:shadow-black/40 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-12 right-12 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"
          />

          <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold mb-5">
            Ready to understand yourself?
          </p>

          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-5 leading-[1.08] text-slate-900 dark:text-white">
            Your habits have patterns.
            <br />
            <span className="text-shimmer">It&apos;s time to see them.</span>
          </h2>

          <p className="text-slate-600 dark:text-white/45 text-base mb-9 leading-relaxed max-w-xl mx-auto">
            Engineered for developers, students, and builders who want statistical clarity on why habits stick—and early warnings before streaks break.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/sign-up"
              id="final-cta"
              className="btn-shimmer w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-semibold text-base transition-all duration-300 shadow-2xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:-translate-y-1"
            >
              Start for free — no card needed →
            </Link>
            <Link
              href="/demo"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border border-slate-200 dark:border-white/12 bg-slate-100/80 hover:bg-slate-200/80 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] text-slate-800 dark:text-white font-semibold text-base transition-all duration-200"
            >
              Explore 120-day live demo
            </Link>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-white/35">
            <span>✓ Free forever tier</span>
            <span>✓ Zero-knowledge GDPR export &amp; delete</span>
            <span>✓ 60-second daily check-in</span>
          </div>
        </motion.div>
      </section>

      {/* Editorial Footer — Footer Design inspired */}
      <footer className="relative border-t border-slate-200 dark:border-white/5 px-6 pt-16 pb-10 bg-white/60 dark:bg-[#07080f] overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-14">
            {/* Brand column */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-indigo-600/30">
                  B
                </div>
                <span className="text-base font-semibold text-slate-900 dark:text-white">
                  Behavior<span className="text-indigo-600 dark:text-indigo-400">OS</span>
                </span>
              </div>
              <p className="text-sm text-slate-500 dark:text-white/40 max-w-xs leading-relaxed mb-5">
                Personal behavior intelligence platform for engineers and builders who want answers, not just streaks.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                All intelligence engines operational
              </div>
            </div>

            {/* Product */}
            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-900 dark:text-white/70 mb-4">
                Product
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-500 dark:text-white/40">
                <li><a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors">Features</a></li>
                <li><a href="#how" className="hover:text-slate-900 dark:hover:text-white transition-colors">How it works</a></li>
                <li><a href="#demo" className="hover:text-slate-900 dark:hover:text-white transition-colors">Risk Simulator</a></li>
                <li><Link href="/demo" className="hover:text-slate-900 dark:hover:text-white transition-colors">120-Day Demo</Link></li>
                <li><a href="#pricing" className="hover:text-slate-900 dark:hover:text-white transition-colors">Free Plan</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div className="md:col-span-2">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-900 dark:text-white/70 mb-4">
                Legal
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-500 dark:text-white/40">
                <li><Link href="/privacy" className="hover:text-slate-900 dark:hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-slate-900 dark:hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="/sign-up" className="hover:text-slate-900 dark:hover:text-white transition-colors">Get Started</Link></li>
              </ul>
            </div>

            {/* Stack / Compliance */}
            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-900 dark:text-white/70 mb-4">
                Built With
              </h3>
              <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-white/45">
                <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.07]">
                  Next.js 16
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.07]">
                  Pearson r + t-test
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.07]">
                  GDPR Compliant
                </span>
              </div>
            </div>
          </div>

          {/* Oversized Editorial Wordmark */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            aria-hidden="true"
            className="select-none text-center font-extrabold tracking-tighter leading-[0.88] text-[clamp(3.25rem,13vw,9.5rem)] bg-gradient-to-b from-slate-900/15 via-slate-900/8 to-transparent dark:from-white/15 dark:via-white/[0.05] dark:to-transparent bg-clip-text text-transparent pb-4"
          >
            BehaviorOS
          </motion.div>

          <div className="border-t border-slate-200 dark:border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-slate-400 dark:text-white/25">
              © 2026 BehaviorOS. Built for people who want answers.
            </p>
            <p className="text-xs text-slate-400 dark:text-white/20">
              Behavior Intelligence Platform
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
