"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const faqs = [
  {
    q: "Is my data private and secure?",
    a: "Absolutely. All your habit and behavioral data is encrypted at rest and in transit. We never sell or share your data with third parties. You can export or delete your data at any time.",
  },
  {
    q: "Can I cancel my Pro subscription anytime?",
    a: "Yes — no lock-ins, no questions asked. Cancel from your account settings and you won't be charged again. You keep Pro access until the end of your billing period.",
  },
  {
    q: "What's included in the 7-day free trial?",
    a: "Full access to every Pro feature — Correlation Engine, Failure Analysis, Prediction Engine, Weekly AI Reports, and unlimited habits. No credit card required to start.",
  },
  {
    q: "How does the AI coaching report work?",
    a: "Every Sunday, GPT-4 analyzes your past 7 days of check-ins, habits, and behavioral patterns. It generates a personalized report with your #1 insight and the one action most likely to improve your next week.",
  },
  {
    q: "How accurate is the Prediction Engine?",
    a: "Based on beta user data, the engine predicts habit failure with ~82% accuracy when you have at least 2 weeks of check-in history. Accuracy improves as it learns your personal patterns.",
  },
  {
    q: "Do I need to log data every single day?",
    a: "The more consistently you log, the more accurate the insights. But even 4–5 check-ins per week gives the engine enough signal to detect meaningful patterns within 2–3 weeks.",
  },
];

function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative rounded-xl border transition-all duration-300 overflow-hidden ${
        open
          ? "border-indigo-500/30 bg-indigo-500/[0.04]"
          : "border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12] hover:bg-white/[0.03]"
      }`}
    >
      {/* Left accent bar */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl transition-all duration-300 ${
          open ? "bg-gradient-to-b from-indigo-500 to-violet-500 opacity-100" : "opacity-0"
        }`}
      />

      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left min-h-[56px] touch-manipulation"
      >
        <span className={`text-sm font-semibold transition-colors duration-200 ${open ? "text-white" : "text-white/75 group-hover:text-white/90"}`}>
          {q}
        </span>

        {/* Animated chevron */}
        <motion.div
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center border transition-all duration-300 ${
            open
              ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-400"
              : "border-white/10 bg-white/5 text-white/40 group-hover:border-white/20 group-hover:text-white/60"
          }`}
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="px-6 pb-5 text-sm text-white/50 leading-relaxed">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQ() {
  return (
    <section className="px-4 sm:px-6 py-16 sm:py-28 border-t border-white/5 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 70%)" }}
      />

      <div className="max-w-2xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-400 uppercase tracking-widest font-medium mb-3"
          >
            Got questions?
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight"
          >
            Frequently asked{" "}
            <span className="text-shimmer">questions</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-white/35 text-sm mt-3"
          >
            Everything you need to know before you start.
          </motion.p>
        </div>

        {/* FAQ list */}
        <div className="flex flex-col gap-3">
          {faqs.map((faq, i) => (
            <FAQItem key={faq.q} q={faq.q} a={faq.a} index={i} />
          ))}
        </div>

        {/* Bottom note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-xs text-white/25 mt-10"
        >
          Still have questions?{" "}
          <a href="mailto:hello@behavioros.app" className="text-indigo-400 hover:text-indigo-300 transition-colors">
            Reach out to us →
          </a>
        </motion.p>
      </div>
    </section>
  );
}
