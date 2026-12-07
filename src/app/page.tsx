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

      <CustomCursor />
      <Navbar />
      <Hero />
      <MarqueeStrip />
      <HowItWorks />
      <Simulator />
      <BentoGrid />
      <Testimonials />
      <Pricing />

      {/* Final CTA — full width gradient panel */}
      <section className="relative px-6 py-36 overflow-hidden border-t border-white/5">
        {/* Background mesh */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              background: `
                radial-gradient(ellipse 80% 60% at 50% 50%, rgba(99,102,241,0.12) 0%, transparent 60%),
                radial-gradient(ellipse 40% 40% at 20% 80%, rgba(124,58,237,0.08) 0%, transparent 50%),
                radial-gradient(ellipse 40% 40% at 80% 20%, rgba(168,85,247,0.06) 0%, transparent 50%)
              `,
            }}
          />
          {/* Grid overlay */}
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

        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold mb-4"
          >
            Ready to understand yourself?
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-[1.1] text-slate-900 dark:text-white"
          >
            Your habits have patterns.
            <br />
            <span className="text-shimmer">It&apos;s time to see them.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-600 dark:text-white/40 text-base mb-10 leading-relaxed max-w-lg mx-auto"
          >
            Engineered for developers and students who want to understand the science behind their habits.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/sign-up"
              id="final-cta"
              className="btn-shimmer inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl font-semibold text-base transition-all duration-300 shadow-2xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:-translate-y-1"
            >
              Start for free — no card needed →
            </Link>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="mt-4 text-xs text-slate-400 dark:text-white/20"
          >
            Free forever tier · No credit card required · Privacy-first
          </motion.p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-white/5 px-6 py-12 bg-white/40 dark:bg-transparent">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-indigo-600/30">
                  B
                </div>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  Behavior<span className="text-indigo-600 dark:text-indigo-400">OS</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-white/25 max-w-[240px] leading-relaxed">
                Behavior intelligence platform for engineers who want answers, not just streaks.
              </p>
            </div>

            {/* Nav links */}
            <div className="grid grid-cols-2 gap-x-16 gap-y-2 text-xs text-slate-500 dark:text-white/30">
              {[
                { label: "Features", href: "#features" },
                { label: "How it works", href: "#how" },
                { label: "Insights", href: "#insights" },
                { label: "Pricing", href: "#pricing" },
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms of Service", href: "/terms" },
              ].map((l) => (
                <a key={l.label} href={l.href} className="hover:text-slate-900 dark:hover:text-white/70 transition-colors">
                  {l.label}
                </a>
              ))}
            </div>

            {/* Platform Badges */}
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-white/30">
              <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-white/50">
                ⚡ Next.js 16
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-white/50">
                🔒 GDPR Compliant
              </span>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-white/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-2">
            <p className="text-xs text-slate-400 dark:text-white/20">© 2026 BehaviorOS. Built with ♥ for people who want answers.</p>
            <p className="text-xs text-slate-400 dark:text-white/15">Behavior Intelligence Platform — Beta</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
