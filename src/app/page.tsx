"use client";

import dynamic from "next/dynamic";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/sections/Hero";
import MarqueeStrip from "@/components/sections/MarqueeStrip";
import HowItWorks from "@/components/sections/HowItWorks";
import BentoGrid from "@/components/sections/BentoGrid";
import Testimonials from "@/components/sections/Testimonials";
import FAQ from "@/components/sections/FAQ";
import Pricing from "@/components/sections/Pricing";
import Link from "next/link";
import { motion } from "framer-motion";

const CustomCursor = dynamic(() => import("@/components/ui/CustomCursor"), { ssr: false });
const Simulator = dynamic(() => import("@/components/sections/Simulator"), { ssr: false });

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#08080f] text-white overflow-x-hidden">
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
      <FAQ />
      <Pricing />

      {/* Final CTA — full width gradient panel */}
      <section className="relative px-4 sm:px-6 py-20 sm:py-36 overflow-hidden border-t border-white/5">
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
            className="text-xs text-indigo-400 uppercase tracking-widest font-medium mb-4"
          >
            Ready to understand yourself?
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-6 leading-[1.1]"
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
            className="text-white/40 text-base mb-10 leading-relaxed"
          >
            Join thousands of students and engineers who stopped guessing and
            started understanding their own behavior.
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
              className="btn-shimmer inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl font-semibold text-base transition-all duration-300 shadow-2xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:-translate-y-1"
            >
              Start for free — no card needed →
            </Link>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="mt-4 text-xs text-white/20"
          >
            Free forever plan · No credit card · Cancel anytime
          </motion.p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-4 sm:px-6 py-10 sm:py-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="relative">
                  <div className="absolute inset-0 rounded-xl bg-indigo-500/40 blur-md scale-110" />
                  <div className="relative w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-400 via-indigo-500 to-violet-600 flex items-center justify-center text-xs font-black shadow-lg shadow-indigo-600/40">
                    B
                  </div>
                </div>
                <span className="text-sm font-bold">
                  Behavior<span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">OS</span>
                </span>
              </div>
              <p className="text-xs text-white/25 max-w-[220px] leading-relaxed">
                Behavior intelligence for students and engineers who want answers, not just streaks.
              </p>
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 gap-x-12 sm:gap-x-16 gap-y-3 text-xs text-white/30">
              {[
                { label: "Features", href: "#features" },
                { label: "How it works", href: "#how" },
                { label: "Demo", href: "#demo" },
                { label: "Pricing", href: "#pricing" },
                { label: "Privacy", href: "/privacy" },
                { label: "Terms", href: "/terms" },
              ].map((l) => (
                <a key={l.label} href={l.href} className="hover:text-white/70 transition-colors">
                  {l.label}
                </a>
              ))}
            </div>

            {/* Social */}
            <div className="flex items-center gap-3 md:self-start">
              {[
                {
                  label: "GitHub",
                  icon: (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                  ),
                },
                {
                  label: "Twitter",
                  icon: (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  ),
                },
              ].map((s) => (
                <a
                  key={s.label}
                  href="#"
                  aria-label={s.label}
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/10 hover:border-white/15 transition-all duration-200"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-2">
            <p className="text-xs text-white/20">© 2026 BehaviorOS. Built with ♥ for people who want answers.</p>
            <p className="text-xs text-white/15">Behavior Intelligence Platform — Beta</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
