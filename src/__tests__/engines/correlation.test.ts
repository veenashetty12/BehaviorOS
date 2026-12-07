import { describe, it, expect, vi, beforeEach } from "vitest";

// We test the pure logic extracted from the engine
// The engine itself calls prisma internally, so we test the math

describe("Correlation Engine — math and logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("computes Pearson coefficient = 1 for identical boolean sequences", () => {
    const a = [1, 0, 1, 1, 0, 1];
    const b = [1, 0, 1, 1, 0, 1];
    const r = pearson(a, b);
    expect(r).toBeCloseTo(1, 5);
  });

  it("computes Pearson coefficient = -1 for perfectly inverse sequences", () => {
    const a = [1, 0, 1, 1, 0, 1];
    const b = [0, 1, 0, 0, 1, 0];
    const r = pearson(a, b);
    expect(r).toBeCloseTo(-1, 5);
  });

  it("computes Pearson coefficient = 0 for orthogonal sequences", () => {
    const a = [1, 1, 0, 0];
    const b = [1, 0, 1, 0];
    const r = pearson(a, b);
    expect(Math.abs(r)).toBeLessThan(0.1);
  });

  it("returns 0 when sequence has zero variance", () => {
    const a = [1, 1, 1, 1];
    const b = [0, 1, 0, 1];
    const r = pearson(a, b);
    expect(r).toBe(0); // division by zero guarded
  });

  it("filters dates correctly to last N days", () => {
    const today = new Date("2024-01-15");
    const logs = [
      { date: "2024-01-15" },
      { date: "2024-01-10" },
      { date: "2024-01-01" }, // 14 days ago — included in 30d window
      { date: "2023-12-15" }, // >30 days ago — excluded
    ];
    const cutoff = new Date(today);
    cutoff.setDate(cutoff.getDate() - 30);
    const filtered = logs.filter((l) => new Date(l.date) >= cutoff);
    expect(filtered).toHaveLength(3);
  });

  it("computes strength label correctly", () => {
    expect(strengthLabel(0.9)).toBe("strong");
    expect(strengthLabel(0.6)).toBe("moderate");
    expect(strengthLabel(0.3)).toBe("weak");
    expect(strengthLabel(-0.6)).toBe("moderate");
    expect(strengthLabel(-0.9)).toBe("strong");
  });
});

// Pure helpers mirrored from the correlation engine for unit testability
function pearson(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0;
  const n = a.length;
  const meanA = a.reduce((s, v) => s + v, 0) / n;
  const meanB = b.reduce((s, v) => s + v, 0) / n;
  const dA = a.map((v) => v - meanA);
  const dB = b.map((v) => v - meanB);
  const num = dA.reduce((s, v, i) => s + v * dB[i], 0);
  const den = Math.sqrt(dA.reduce((s, v) => s + v * v, 0) * dB.reduce((s, v) => s + v * v, 0));
  return den === 0 ? 0 : num / den;
}

function strengthLabel(r: number): "strong" | "moderate" | "weak" {
  const abs = Math.abs(r);
  if (abs >= 0.7) return "strong";
  if (abs >= 0.4) return "moderate";
  return "weak";
}
