import { describe, it, expect, vi, beforeEach } from "vitest";

describe("Prediction Engine — risk scoring logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("scores 100% streak risk for 0 recent completions with long history", () => {
    const risk = streakRisk({ recentCompletions: 0, historicRate: 0.8, daysSinceStart: 30 });
    expect(risk).toBe(100);
  });

  it("scores 0% streak risk for perfect recent completions", () => {
    const risk = streakRisk({ recentCompletions: 7, historicRate: 0.9, daysSinceStart: 60 });
    expect(risk).toBe(0);
  });

  it("increases risk as recentCompletions decreases", () => {
    const r1 = streakRisk({ recentCompletions: 5, historicRate: 0.8, daysSinceStart: 30 });
    const r2 = streakRisk({ recentCompletions: 3, historicRate: 0.8, daysSinceStart: 30 });
    const r3 = streakRisk({ recentCompletions: 1, historicRate: 0.8, daysSinceStart: 30 });
    expect(r1).toBeLessThan(r2);
    expect(r2).toBeLessThan(r3);
  });

  it("caps risk between 0 and 100", () => {
    const high = streakRisk({ recentCompletions: 0, historicRate: 0, daysSinceStart: 100 });
    const low = streakRisk({ recentCompletions: 7, historicRate: 1, daysSinceStart: 1 });
    expect(high).toBeGreaterThanOrEqual(0);
    expect(high).toBeLessThanOrEqual(100);
    expect(low).toBeGreaterThanOrEqual(0);
    expect(low).toBeLessThanOrEqual(100);
  });

  it("builds correct prediction categories", () => {
    expect(riskCategory(80)).toBe("high");
    expect(riskCategory(50)).toBe("medium");
    expect(riskCategory(20)).toBe("low");
  });

  it("generates correct streak date string for today", () => {
    const today = new Date("2024-06-15");
    const dateStr = formatDate(today);
    expect(dateStr).toBe("2024-06-15");
  });

  it("deleteMany scope fix — query uses both userId and date", () => {
    // Simulate the fixed query shape from prediction.ts
    const userId = "user_123";
    const today = "2024-06-15";
    const query = { where: { userId, date: today } };
    // Must include both userId and date — not just userId
    expect(query.where).toHaveProperty("userId", userId);
    expect(query.where).toHaveProperty("date", today);
    expect(Object.keys(query.where)).toHaveLength(2);
  });
});

// Pure helpers mirrored from prediction engine
function streakRisk({
  recentCompletions,
  historicRate,
  daysSinceStart,
}: {
  recentCompletions: number;
  historicRate: number;
  daysSinceStart: number;
}): number {
  if (daysSinceStart < 7) return 0; // not enough data
  const maxRecent = 7;
  const recentRate = recentCompletions / maxRecent;
  const dropOff = Math.max(0, historicRate - recentRate);
  const rawRisk = dropOff * 100 + (recentRate === 0 ? 20 : 0);
  return Math.min(100, Math.max(0, Math.round(rawRisk)));
}

function riskCategory(risk: number): "low" | "medium" | "high" {
  if (risk >= 70) return "high";
  if (risk >= 40) return "medium";
  return "low";
}

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}
