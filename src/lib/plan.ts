export type EffectivePlan = "free" | "trial" | "pro";

/** Feature flag — Pro billing active by default (set NEXT_PUBLIC_ENABLE_PRO=false to pause) */
export const PRO_BILLING_ENABLED = process.env.NEXT_PUBLIC_ENABLE_PRO !== "false";

export interface PlanUser {
  plan: string;
  trialEndsAt: Date | null;
  trialStartedAt?: Date | null;
}

/**
 * Resolves the effective subscription plan for a user.
 * - "pro" if they have an active paid plan
 * - "trial" if they're within their free trial window
 * - "free" otherwise
 */
export function getEffectivePlan(user: PlanUser): EffectivePlan {
  if (user.plan === "pro") return "pro";
  if (user.trialEndsAt && user.trialEndsAt > new Date()) return "trial";
  return "free";
}

/** Returns true if the user has Pro features (or if Pro billing is disabled for Beta). */
export function hasProAccess(user: PlanUser | null | undefined): boolean {
  if (!PRO_BILLING_ENABLED) return true;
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
