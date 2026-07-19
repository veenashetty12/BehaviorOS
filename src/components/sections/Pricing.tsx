"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const tiers = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    description: "Get started with core habit tracking",
    features: [
      "Up to 5 habits",
      "Daily check-in (mood, energy, sleep)",
      "Basic streak tracking",
      "30-day history",
      "Weekly summary (no AI)",
    ],
    locked: ["Correlation Engine", "Failure Analysis", "AI Reports", "Prediction Engine"],
    cta: "Get started free",
    href: "/sign-up",
    highlight: false,
  },
  {
    name: "Pro",
    price: "₹299",
    period: "/month",
    annual: "₹2,499/year — save 30%",
    description: "The full Behavior Intelligence Platform",
    features: [
      "Everything in Free",
      "Unlimited habits",
      "Correlation Engine",
      "Failure Analysis Engine",
      "Weekly AI Reports (GPT-4)",
      "Prediction Engine",
      "Goal tracking + habit linking",
      "Full data history",
      "Data export (JSON / CSV)",
    ],
    cta: "Start 7-day free trial",
    href: "/sign-up",
    highlight: true,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="px-4 sm:px-6 py-16 sm:py-28 border-t border-white/5 relative overflow-hidden">
      {/* Background glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(99,102,241,0.07) 0%, transparent 70%)" }}
      />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs text-indigo-400 uppercase tracking-widest font-medium mb-3"
          >
            Simple pricing
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight"
          >
            Start free. Upgrade when you&apos;re ready.
          </motion.h2>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-5 md:gap-6 items-start max-w-2xl mx-auto">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative rounded-2xl flex flex-col touch-manipulation ${
                tier.highlight
                  ? "border border-indigo-500/30 bg-gradient-to-b from-indigo-500/8 to-violet-500/4 pt-10 sm:pt-14 p-6 sm:p-8 order-first md:order-last"
                  : "border border-white/10 bg-white/[0.02] p-6 sm:p-8 order-last md:order-first"
              }`}
            >
              {/* Rotating gradient border for Pro */}
              {tier.highlight && (
                <div
                  className="absolute inset-0 rounded-2xl pointer-events-none"
                  style={{
                    padding: "1px",
                    background: "linear-gradient(135deg, rgba(99,102,241,0.5), rgba(124,58,237,0.2), rgba(168,85,247,0.5), rgba(99,102,241,0.5))",
                    WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                  }}
                />
              )}

              {/* Glow behind Pro card */}
              {tier.highlight && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: "radial-gradient(circle at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%)",
                  }}
                />
              )}

              {/* Trial badge for Pro */}
              {tier.highlight && (
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
                  <div className="px-4 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full text-xs font-semibold whitespace-nowrap shadow-xl shadow-indigo-600/30 flex items-center gap-1.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
                    </span>
                    7-day free trial
                  </div>
                </div>
              )}

              {/* Tier info */}
              <div className="mb-6 relative z-10">
                <p className={`text-sm font-medium mb-1 ${tier.highlight ? "text-indigo-400" : "text-white/40"}`}>
                  {tier.name}
                </p>
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-4xl font-black">{tier.price}</span>
                  <span className="text-white/40 text-sm mb-1.5">{tier.period}</span>
                </div>
                {tier.annual && (
                  <p className="text-xs text-emerald-400 font-medium">{tier.annual}</p>
                )}
                <p className="text-xs text-white/30 mt-2">{tier.description}</p>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8 relative z-10 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-white/65">
                    <span className={`mt-0.5 flex-shrink-0 ${tier.highlight ? "text-indigo-400" : "text-emerald-400"}`}>✓</span>
                    {f}
                  </li>
                ))}
                {tier.locked?.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-white/20 line-through">
                    <span>✗</span>
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                href={tier.href}
                id={`pricing-${tier.name.toLowerCase()}-cta`}
                className={`relative z-10 flex items-center justify-center min-h-[48px] text-center py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 touch-manipulation ${
                  tier.highlight
                    ? "btn-shimmer bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl shadow-indigo-600/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
                    : "border border-white/12 hover:border-white/22 hover:bg-white/5 hover:-translate-y-0.5"
                }`}
              >
                {tier.cta}
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Trust note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-xs text-white/20 mt-8"
        >
          No credit card required · Cancel anytime · 7-day money-back guarantee
        </motion.p>
      </div>
    </section>
  );
}
