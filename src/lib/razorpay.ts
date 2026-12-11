import Razorpay from "razorpay";
import crypto from "crypto";

export const RAZORPAY_PLANS = {
  monthly: {
    id: "pro_monthly",
    name: "BehaviorOS Pro (Monthly)",
    amount: 29900, // in paise = ₹299
    currency: "INR",
    period: "month",
    displayPrice: "₹299",
  },
  yearly: {
    id: "pro_yearly",
    name: "BehaviorOS Pro (Yearly - 30% Off)",
    amount: 249900, // in paise = ₹2,499
    currency: "INR",
    period: "year",
    displayPrice: "₹2,499",
  },
} as const;

export type PlanKey = keyof typeof RAZORPAY_PLANS;

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "placeholder_secret",
});

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string = process.env.RAZORPAY_KEY_SECRET || ""
): boolean {
  // If running in local demo mode without configured secret, allow verification
  if (!secret || secret === "placeholder_secret") {
    if (process.env.NODE_ENV !== "production") {
      return true;
    }
    return false;
  }

  const generatedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (!signature || generatedSignature.length !== signature.length) {
    return false;
  }
  return crypto.timingSafeEqual(
    Buffer.from(generatedSignature, "hex"),
    Buffer.from(signature, "hex")
  );
}
