export type EffectivePlan = "free" | "trial" | "pro";

/**
 * Payment gateway feature flag.
 * Keep false while only the Free plan is active and Razorpay payments are disabled.
 * Set NEXT_PUBLIC_ENABLE_PAYMENTS=true when ready to enable Razorpay checkout.
 */
export const PAYMENTS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_PAYMENTS === "true";

/** Preserved for backward compatibility with existing plan checks */
export const PRO_BILLING_ENABLED = true;

export const PLANS = {
  free: {
    id: "free",
    name: "Free Plan",
    maxHabits: 5,
    available: true,
  },
  pro: {
    id: "pro",
    name: "BehaviorOS Pro",
    maxHabits: 50,
    available: PAYMENTS_ENABLED,
  },
} as const;

export interface PlanUser {
  plan: string;
  proExpiresAt?: Date | null;
  trialEndsAt: Date | null;
  trialStartedAt?: Date | null;
}

/**
 * Resolves the effective subscription plan for a user.
 * - "pro" if they have an active paid plan (non-expired proExpiresAt, or legacy null)
 * - "trial" if they're within their free trial window
 * - "free" otherwise
 */
export function getEffectivePlan(user: PlanUser): EffectivePlan {
  if (user.plan === "pro" && (!user.proExpiresAt || user.proExpiresAt > new Date())) {
    return "pro";
  }
  if (user.trialEndsAt && user.trialEndsAt > new Date()) return "trial";
  return "free";
}

/** Returns true if the user has Pro features (Free users remain on Free limits). */
export function hasProAccess(user: PlanUser | null | undefined): boolean {
  if (!user) return false;
  return getEffectivePlan(user) !== "free";
}

export function isTrialExpired(user: PlanUser): boolean {
  if (user.plan === "pro") return false;
  if (!user.trialEndsAt) return false;
  return user.trialEndsAt <= new Date();
}

export function trialDaysRemaining(user: PlanUser): number {
  if (!user.trialEndsAt || user.plan === "pro") return 0;
  const diff = user.trialEndsAt.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
