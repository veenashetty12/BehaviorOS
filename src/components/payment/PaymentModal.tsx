"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@clerk/nextjs";
import { PAYMENTS_ENABLED } from "@/lib/plan";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any;
  }
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialPlan?: "monthly" | "yearly";
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function PaymentModal({
  isOpen,
  onClose,
  onSuccess,
  initialPlan = "monthly",
}: PaymentModalProps) {
  const { user } = useUser();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">(initialPlan);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Sandbox simulation dialog if no real keys are set
  const [sandboxOrder, setSandboxOrder] = useState<{
    orderId: string;
    amount: number;
    planType: string;
  } | null>(null);

  if (!isOpen) return null;

  if (!PAYMENTS_ENABLED) {
    return (
      <AnimatePresence>
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coming-soon-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#121422] p-6 sm:p-8 shadow-2xl relative overflow-hidden"
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "radial-gradient(circle at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 70%)",
              }}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:text-white/40 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              ✕
            </button>

            <div className="relative z-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-2xl mx-auto shadow-lg shadow-indigo-600/25">
                🚀
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/25 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
                Coming Soon
              </div>

              <h3
                id="coming-soon-title"
                className="text-xl font-bold text-slate-900 dark:text-white tracking-tight"
              >
                Pro Plan — Coming Soon! 🚀
              </h3>

              <p className="text-sm text-slate-600 dark:text-[#94a3b8] leading-relaxed">
                We&apos;re working on something exciting! Pro features and subscriptions will be available soon. For now, enjoy everything available in your Free plan.
              </p>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/25 transition-all cursor-pointer mt-2"
              >
                Okay, Got it
              </button>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    );
  }

  const handlePay = async () => {
    setLoading(true);
    setError("");

    try {
      // 1. Create order on server
      const res = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planType: selectedPlan }),
      });

      const orderData = await res.json();
      if (!res.ok || !orderData.orderId) {
        throw new Error(orderData.error || "Failed to create payment order");
      }

      // Check if real Razorpay keys are configured
      const hasRealKeys =
        orderData.keyId &&
        orderData.keyId.startsWith("rzp_") &&
        orderData.keyId !== "rzp_test_placeholder";

      if (!hasRealKeys) {
        // Open local development test simulator
        setSandboxOrder({
          orderId: orderData.orderId,
          amount: orderData.amount,
          planType: selectedPlan,
        });
        setLoading(false);
        return;
      }

      // 2. Load Razorpay Checkout SDK
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error("Unable to load payment gateway. Please check your internet connection.");
      }

      // 3. Open official Razorpay modal
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "BehaviorOS",
        description: `BehaviorOS Pro (${selectedPlan === "yearly" ? "Annual" : "Monthly"})`,
        image: "/icons/icon-192.png",
        order_id: orderData.orderId,
        handler: async function (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          await verifyPayment({
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
            planType: selectedPlan,
          });
        },
        prefill: {
          name: user?.fullName || "",
          email: user?.primaryEmailAddress?.emailAddress || "",
        },
        theme: {
          color: "#6366f1",
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (failResponse: { error: { description: string } }) {
        setError(failResponse.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });
      rzp.open();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payment initialization failed.");
      setLoading(false);
    }
  };

  const verifyPayment = async (payload: {
    orderId: string;
    paymentId: string;
    signature: string;
    planType: string;
  }) => {
    try {
      const vRes = await fetch("/api/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const vData = await vRes.json();
      if (!vRes.ok || !vData.success) {
        throw new Error(vData.error || "Verification failed");
      }

      setSuccessMessage("🎉 Payment successful! Welcome to BehaviorOS Pro!");
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1800);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to verify payment with server.");
    } finally {
      setLoading(false);
      setSandboxOrder(null);
    }
  };

  const simulateSandboxPayment = async () => {
    if (!sandboxOrder) return;
    setLoading(true);
    await verifyPayment({
      orderId: sandboxOrder.orderId,
      paymentId: `pay_sim_${Date.now()}`,
      signature: "simulated_valid_signature",
      planType: sandboxOrder.planType,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#0c0d16] border border-slate-200 dark:border-white/[0.08] shadow-2xl overflow-hidden p-6 relative"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:text-white/40 dark:hover:text-white text-lg transition-colors cursor-pointer"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 mb-2">
            <span>⚡</span>
            <span>Indian UPI & Card Checkout</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-heading">
            Upgrade to BehaviorOS Pro
          </h2>
          <p className="text-xs text-slate-500 dark:text-white/50 mt-1">
            Unlock the full Correlation Engine, Failure Analysis, and Daily Risk Predictions.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 font-medium">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-400 font-bold">
            {successMessage}
          </div>
        )}

        {/* Plan Selector */}
        {!sandboxOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {/* Monthly */}
              <button
                type="button"
                onClick={() => setSelectedPlan("monthly")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedPlan === "monthly"
                    ? "bg-indigo-50/80 dark:bg-indigo-500/15 border-indigo-500 text-slate-900 dark:text-white shadow-xs"
                    : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-white/70 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Monthly
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                      selectedPlan === "monthly"
                        ? "border-indigo-600 bg-indigo-600 text-white font-bold"
                        : "border-slate-300 dark:border-white/20"
                    }`}
                  >
                    {selectedPlan === "monthly" && "✓"}
                  </div>
                </div>
                <div className="text-xl font-bold">₹299</div>
                <div className="text-[11px] text-slate-500 dark:text-white/40">per month</div>
              </button>

              {/* Yearly */}
              <button
                type="button"
                onClick={() => setSelectedPlan("yearly")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative ${
                  selectedPlan === "yearly"
                    ? "bg-indigo-50/80 dark:bg-indigo-500/15 border-indigo-500 text-slate-900 dark:text-white shadow-xs"
                    : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.06] text-slate-700 dark:text-white/70 hover:border-slate-300"
                }`}
              >
                <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-emerald-500 text-white shadow-xs">
                  Save 30%
                </span>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Yearly
                  </span>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                      selectedPlan === "yearly"
                        ? "border-indigo-600 bg-indigo-600 text-white font-bold"
                        : "border-slate-300 dark:border-white/20"
                    }`}
                  >
                    {selectedPlan === "yearly" && "✓"}
                  </div>
                </div>
                <div className="text-xl font-bold">₹2,499</div>
                <div className="text-[11px] text-slate-500 dark:text-white/40">billed annually</div>
              </button>
            </div>

            {/* Feature Perks */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04] space-y-2 text-xs text-slate-700 dark:text-white/80">
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Instant UPI via Google Pay, PhonePe, Paytm, or QR Code</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Full Pearson Correlation Engine (all biometrics & habits)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Failure Analysis Engine & Peak At-Risk Day Detection</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold">✓</span>
                <span>Unlimited habits, custom categories, & goals tracking</span>
              </div>
            </div>

            {/* Pay Button */}
            <button
              type="button"
              onClick={handlePay}
              disabled={loading || !!successMessage}
              className="w-full py-3.5 rounded-xl font-bold text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white shadow-lg shadow-indigo-600/30 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Connecting to Razorpay..."
              ) : (
                <>
                  <span>Pay {selectedPlan === "yearly" ? "₹2,499" : "₹299"} via UPI / Card</span>
                  <span>🔒</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Sandbox Dev Simulator */}
        {sandboxOrder && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-xs mb-1">
                <span>🛠️</span>
                <span>Razorpay Sandbox Demo Mode</span>
              </div>
              <p className="text-[11px] text-amber-800/80 dark:text-amber-200/80 leading-relaxed">
                You haven&apos;t added live Razorpay keys to <code className="font-mono bg-white/40 px-1 rounded">.env</code> yet. You can simulate a successful UPI / RuPay payment right now to test the upgrade flow instantly:
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.06] text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-white/40">Simulated Order:</span>
                <span className="font-mono font-bold text-slate-800 dark:text-white">{sandboxOrder.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-white/40">Amount:</span>
                <span className="font-bold text-emerald-600">₹{(sandboxOrder.amount / 100).toFixed(0)}</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setSandboxOrder(null)}
                className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-white/[0.08] text-xs font-bold text-slate-600 dark:text-white/60 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
              >
                Back
              </button>
              <button
                type="button"
                onClick={simulateSandboxPayment}
                disabled={loading}
                className="flex-2 py-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? "Verifying..." : "Simulate UPI Success (₹299) ✓"}
              </button>
            </div>
          </div>
        )}

        {/* Footer Guarantee */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.04] flex items-center justify-center gap-2 text-[10px] text-slate-400 dark:text-white/30">
          <span>🔒 256-Bit Encrypted</span>
          <span>•</span>
          <span>Razorpay Verified</span>
          <span>•</span>
          <span>Supports GPay, PhonePe, Paytm, RuPay</span>
        </div>
      </motion.div>
    </div>
  );
}
