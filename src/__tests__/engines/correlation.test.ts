import { describe, it, expect } from "vitest";
import {
  pearson,
  getStrength,
  computePValue,
  isStatisticallySignificant,
  generateInsight,
  MIN_PAIRED_DAYS,
} from "@/lib/engines/correlation";

describe("Correlation Engine (real module)", () => {
  it("computes Pearson r = 1 for identical sequences", () => {
    const a = [1, 0, 1, 1, 0, 1, 1, 0];
    const b = [1, 0, 1, 1, 0, 1, 1, 0];
    expect(pearson(a, b)).toBeCloseTo(1, 5);
  });

  it("computes Pearson r = -1 for perfectly inverse sequences", () => {
    const a = [1, 0, 1, 1, 0, 1, 1, 0];
    const b = [0, 1, 0, 0, 1, 0, 0, 1];
    expect(pearson(a, b)).toBeCloseTo(-1, 5);
  });

  it("computes Pearson r = 0 for orthogonal sequences", () => {
    const a = [1, 1, 0, 0, 1, 1, 0, 0];
    const b = [1, 0, 1, 0, 1, 0, 1, 0];
    expect(Math.abs(pearson(a, b))).toBeLessThan(0.1);
  });

  it("returns 0 when sequence has zero variance or fewer than 5 points", () => {
    expect(pearson([1, 1, 1, 1, 1], [0, 1, 0, 1, 0])).toBe(0);
    expect(pearson([1, 0, 1], [1, 0, 1])).toBe(0);
  });

  it("requires at least 14 paired days and p < 0.05 for significance", () => {
    expect(MIN_PAIRED_DAYS).toBe(14);
    expect(isStatisticallySignificant(0.9, 10)).toBe(false); // n < 14
    expect(isStatisticallySignificant(0.35, 14)).toBe(false); // p > 0.05 at n=14
    expect(isStatisticallySignificant(0.7, 18)).toBe(true); // p < 0.05
    expect(computePValue(0.7, 18)).toBeLessThan(0.05);
  });

  it("classifies correlation strength accurately", () => {
    expect(getStrength(0.8)).toBe("strong");
    expect(getStrength(-0.65)).toBe("strong");
    expect(getStrength(0.45)).toBe("moderate");
    expect(getStrength(-0.35)).toBe("moderate");
    expect(getStrength(0.2)).toBe("weak");
  });

  it("formats insight wording accurately using r and sample size", () => {
    const msg = generateInsight("sleep", "habit:Morning Run", 0.7, 18);
    expect(msg).toContain("r = 0.70");
    expect(msg).toContain("18 days");
    expect(msg).toContain("more often");
    expect(msg).not.toContain("changes by 70%");
  });
});
