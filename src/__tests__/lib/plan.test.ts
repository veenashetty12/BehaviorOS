import { describe, it, expect } from "vitest";
import { getEffectivePlan, isTrialExpired, trialDaysRemaining, PAYMENTS_ENABLED, PLANS } from "@/lib/plan";

describe("Plan & Trial helpers", () => {
  it("disables payments and marks Pro as unavailable by default", () => {
    expect(PAYMENTS_ENABLED).toBe(false);
    expect(PLANS.free.available).toBe(true);
    expect(PLANS.pro.available).toBe(false);
  });
  it("returns 'pro' when user.plan === 'pro' regardless of trialEndsAt", () => {
    expect(getEffectivePlan({ plan: "pro", trialEndsAt: null })).toBe("pro");
    expect(getEffectivePlan({ plan: "pro", trialEndsAt: new Date(Date.now() - 86400000) })).toBe("pro");
  });

  it("returns 'trial' when trialEndsAt is in the future", () => {
    const future = new Date(Date.now() + 3 * 86400000);
    expect(getEffectivePlan({ plan: "free", trialEndsAt: future })).toBe("trial");
    expect(isTrialExpired({ plan: "free", trialEndsAt: future })).toBe(false);
    expect(trialDaysRemaining({ plan: "free", trialEndsAt: future })).toBe(3);
  });

  it("returns 'free' and expired when trialEndsAt is in the past", () => {
    const past = new Date(Date.now() - 86400000);
    expect(getEffectivePlan({ plan: "free", trialEndsAt: past })).toBe("free");
    expect(isTrialExpired({ plan: "free", trialEndsAt: past })).toBe(true);
    expect(trialDaysRemaining({ plan: "free", trialEndsAt: past })).toBe(0);
  });

  it("returns 'free' when trialEndsAt is null", () => {
    expect(getEffectivePlan({ plan: "free", trialEndsAt: null })).toBe("free");
    expect(isTrialExpired({ plan: "free", trialEndsAt: null })).toBe(false);
    expect(trialDaysRemaining({ plan: "free", trialEndsAt: null })).toBe(0);
  });
});
