import { describe, it, expect } from "vitest";
import { scoreHabitRisk, computeAllHabitRisks } from "@/lib/engines/prediction";

describe("Prediction Engine (real module)", () => {
  const habit = { id: "h1", name: "Morning Run", icon: "🏃", habitType: "good" };

  it("scores high/critical risk when sleep < 6h, energy <= 3, stressed mood, and recent failures", () => {
    const res = scoreHabitRisk({
      habit,
      todayCheckin: { sleepHours: 5, energyLevel: 2, mood: "stressed" },
      recentLogs: [
        { habitId: "h1", date: "2026-12-01", status: "failed" },
        { habitId: "h1", date: "2026-12-02", status: "failed" },
        { habitId: "h1", date: "2026-12-03", status: "failed" },
      ],
      monthLogs: [],
      todayDow: "Monday",
    });

    expect(res.riskScore).toBe(85); // 25 + 20 + 15 + 25
    expect(res.riskLevel).toBe("critical");
    expect(res.recommendation).toBeTruthy();
    expect(res.riskFactors[0].impact).toBe(25);
  });

  it("caps riskScore at 100", () => {
    const monthLogs = Array.from({ length: 10 }, (_, i) => ({
      habitId: "h1",
      date: new Date(Date.UTC(2026, 10, 2 + i * 7)), // Mondays
      status: "failed",
    }));

    const res = scoreHabitRisk({
      habit,
      todayCheckin: { sleepHours: 4.5, energyLevel: 2, mood: "stressed" },
      recentLogs: monthLogs.slice(0, 4),
      monthLogs,
      todayDow: "Monday",
    });

    expect(res.riskScore).toBe(100);
    expect(res.riskLevel).toBe("critical");
  });

  it("scores low risk with healthy biometrics and zero failures", () => {
    const res = scoreHabitRisk({
      habit,
      todayCheckin: { sleepHours: 8, energyLevel: 9, mood: "happy" },
      recentLogs: [{ habitId: "h1", date: "2026-12-01", status: "completed" }],
      monthLogs: [],
      todayDow: "Tuesday",
    });

    expect(res.riskScore).toBe(0);
    expect(res.riskLevel).toBe("low");
    expect(res.recommendation).toBeNull();
  });

  it("sorts batch predictions highest risk first", () => {
    const results = computeAllHabitRisks({
      habits: [
        { id: "h_easy", name: "Water", icon: "💧", habitType: "good" },
        { id: "h_hard", name: "Run", icon: "🏃", habitType: "good" },
      ],
      todayCheckin: { sleepHours: 5.5, energyLevel: 5, mood: "neutral" },
      recentLogs: [
        { habitId: "h_hard", date: "2026-12-01", status: "failed" },
        { habitId: "h_hard", date: "2026-12-02", status: "failed" },
        { habitId: "h_hard", date: "2026-12-03", status: "failed" },
      ],
      monthLogs: [],
      todayDow: "Wednesday",
    });

    expect(results[0].habitId).toBe("h_hard");
    expect(results[0].riskScore).toBeGreaterThan(results[1].riskScore);
  });
});
