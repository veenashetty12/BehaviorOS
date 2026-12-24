export type EffectivePlan = "free" | "trial" | "pro";

/**
 * Hard-disabled Pro & Paid Services flags.
 * Guarantees Pro is never active for any user and no paid third-party APIs
 * (Razorpay, OpenAI, Resend) can incur charges after deployment.
 */
export const PRO_PLAN_ACTIVE = false;
export const PAYMENTS_ENABLED = false;
export const PRO_BILLING_ENABLED = false;
export const AI_COACHING_ENABLED = false;
export const EMAIL_REPORTS_ENABLED = false;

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
    available: false,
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
 * Locked to "free" while PRO_PLAN_ACTIVE is false so Pro is never active for anyone.
 */
export function getEffectivePlan(_user: PlanUser): EffectivePlan {
  if (!PRO_PLAN_ACTIVE) return "free";
  if (_user.plan === "pro" && (!_user.proExpiresAt || _user.proExpiresAt > new Date())) {
    return "pro";
  }
  if (_user.trialEndsAt && _user.trialEndsAt > new Date()) return "trial";
  return "free";
}

/** Always returns false while PRO_PLAN_ACTIVE is false. */
export function hasProAccess(_user: PlanUser | null | undefined): boolean {
  if (!PRO_PLAN_ACTIVE || !_user) return false;
  return getEffectivePlan(_user) !== "free";
}

export function isTrialExpired(_user: PlanUser): boolean {
  if (!PRO_PLAN_ACTIVE) return false;
  if (_user.plan === "pro") return false;
  if (!_user.trialEndsAt) return false;
  return _user.trialEndsAt <= new Date();
}

export function trialDaysRemaining(_user: PlanUser): number {
  if (!PRO_PLAN_ACTIVE) return 0;
  if (!_user.trialEndsAt || _user.plan === "pro") return 0;
  const diff = _user.trialEndsAt.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
