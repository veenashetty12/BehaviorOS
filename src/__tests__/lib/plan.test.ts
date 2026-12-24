import { describe, it, expect } from "vitest";
import {
  getEffectivePlan,
  hasProAccess,
  isTrialExpired,
  trialDaysRemaining,
  PAYMENTS_ENABLED,
  PRO_PLAN_ACTIVE,
  AI_COACHING_ENABLED,
  EMAIL_REPORTS_ENABLED,
  PLANS,
} from "@/lib/plan";

describe("Plan & Zero-Cost Guardrails", () => {
  it("disables Pro, payments, AI coaching, and paid email reports globally", () => {
    expect(PRO_PLAN_ACTIVE).toBe(false);
    expect(PAYMENTS_ENABLED).toBe(false);
    expect(AI_COACHING_ENABLED).toBe(false);
    expect(EMAIL_REPORTS_ENABLED).toBe(false);
    expect(PLANS.free.available).toBe(true);
    expect(PLANS.pro.available).toBe(false);
  });

  it("forces every user (including pro DB rows and active trials) to 'free' with no Pro access", () => {
    const future = new Date(Date.now() + 3 * 86400000);
    expect(getEffectivePlan({ plan: "pro", trialEndsAt: null })).toBe("free");
    expect(getEffectivePlan({ plan: "free", trialEndsAt: future })).toBe("free");
    expect(hasProAccess({ plan: "pro", trialEndsAt: future })).toBe(false);
    expect(hasProAccess(null)).toBe(false);
  });

  it("reports no active trial days or expired trial state when Pro is disabled", () => {
    const future = new Date(Date.now() + 3 * 86400000);
    const past = new Date(Date.now() - 86400000);
    expect(isTrialExpired({ plan: "free", trialEndsAt: future })).toBe(false);
    expect(isTrialExpired({ plan: "free", trialEndsAt: past })).toBe(false);
    expect(trialDaysRemaining({ plan: "free", trialEndsAt: future })).toBe(0);
    expect(trialDaysRemaining({ plan: "free", trialEndsAt: null })).toBe(0);
  });
});
