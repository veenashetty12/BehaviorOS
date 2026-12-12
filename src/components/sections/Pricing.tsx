"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import PaymentModal from "@/components/payment/PaymentModal";
import { PAYMENTS_ENABLED } from "@/lib/plan";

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
  const { isSignedIn } = useUser();
  const [showPayment, setShowPayment] = useState(false);

  return (
    <section id="pricing" className="px-6 py-28 border-t border-slate-200 dark:border-white/5 relative overflow-hidden">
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
            className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-semibold mb-3"
          >
            Simple pricing
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Start free. Upgrade when you&apos;re ready.
          </motion.h2>
        </div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative rounded-3xl p-8 overflow-hidden transition-all shadow-sm dark:shadow-none ${
                tier.highlight
                  ? "border-2 border-indigo-500/80 bg-white dark:bg-[#16192e] shadow-xl shadow-indigo-500/5 ring-4 ring-indigo-500/10"
                  : "border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422]"
              }`}
            >
              {/* Glow behind Pro card */}
              {tier.highlight && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: "radial-gradient(circle at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%)",
                  }}
                />
              )}

              {/* Badge for Free (Active) or Pro (Coming Soon / Trial) */}
              {!tier.highlight && !PAYMENTS_ENABLED && (
                <div className="absolute top-0 right-8">
                  <div className="px-3.5 py-1 bg-emerald-50 dark:bg-emerald-500/15 border-x border-b border-emerald-200 dark:border-emerald-500/30 rounded-b-xl text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    Currently Active
                  </div>
                </div>
              )}

              {tier.highlight && (
                <div className="absolute top-0 right-8">
                  <div className="px-3.5 py-1 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-b-xl text-[11px] font-bold text-white shadow-md shadow-indigo-600/30 flex items-center gap-1.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
                    </span>
                    {PAYMENTS_ENABLED ? "7-day free trial" : "Coming Soon"}
                  </div>
                </div>
              )}

              {/* Tier info */}
              <div className="mb-6 relative z-10">
                <p className={`text-sm font-bold mb-1 ${tier.highlight ? "text-indigo-600 dark:text-indigo-400" : "text-slate-500 dark:text-white/40"}`}>
                  {tier.name}
                </p>
                <div className="flex items-end gap-1 mb-1">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">{tier.price}</span>
                  <span className="text-slate-500 dark:text-white/40 text-sm mb-1.5 font-medium">{tier.period}</span>
                </div>
                {tier.annual && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{tier.annual}</p>
                )}
                <p className="text-xs text-slate-500 dark:text-white/40 mt-2">{tier.description}</p>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8 relative z-10">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-white/70 font-medium">
                    <span className={`mt-0.5 flex-shrink-0 font-bold ${tier.highlight ? "text-indigo-600 dark:text-indigo-400" : "text-emerald-600 dark:text-emerald-400"}`}>✓</span>
                    {f}
                  </li>
                ))}
                {tier.locked?.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-slate-400 dark:text-white/20 line-through">
                    <span>✗</span>
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              {tier.name === "Pro" && !PAYMENTS_ENABLED ? (
                <button
                  type="button"
                  onClick={() => setShowPayment(true)}
                  id="pricing-pro-cta"
                  className="relative z-10 block w-full text-center py-3.5 rounded-xl font-bold text-sm transition-all duration-300 btn-shimmer bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xl shadow-indigo-600/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 cursor-pointer"
                >
                  Upgrade to Pro — Coming Soon
                </button>
              ) : tier.name === "Pro" && isSignedIn ? (
                <button
                  type="button"
                  onClick={() => setShowPayment(true)}
                  id="pricing-pro-cta"
                  className="relative z-10 block w-full text-center py-3.5 rounded-xl font-bold text-sm transition-all duration-300 btn-shimmer bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xl shadow-indigo-600/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 cursor-pointer"
                >
                  Upgrade to Pro (₹299) ⚡
                </button>
              ) : (
                <Link
                  href={tier.href}
                  id={`pricing-${tier.name.toLowerCase()}-cta`}
                  className={`relative z-10 block text-center py-3.5 rounded-xl font-bold text-sm transition-all duration-300 ${
                    tier.highlight
                      ? "btn-shimmer bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-xl shadow-indigo-600/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
                      : "border border-slate-300 dark:border-white/12 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-800 dark:text-white hover:-translate-y-0.5"
                  }`}
                >
                  {tier.cta}
                </Link>
              )}
            </motion.div>
          ))}
        </div>

        {/* Payment Modal */}
        <PaymentModal
          isOpen={showPayment}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            window.location.href = "/dashboard";
          }}
        />

        {/* Trust note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-xs text-slate-400 dark:text-white/20 mt-8"
        >
          UPI (Google Pay, PhonePe, Paytm, QR) · RuPay & All Cards · Cancel anytime
        </motion.p>
      </div>
    </section>
  );
}
