import { describe, it, expect, vi, beforeEach } from "vitest";

describe("Failure Analysis Engine — logic", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("identifies top failure day correctly", () => {
    const logs = [
      { date: "2024-01-01", completed: false }, // Monday
      { date: "2024-01-08", completed: false }, // Monday
      { date: "2024-01-02", completed: false }, // Tuesday
      { date: "2024-01-03", completed: true },  // Wednesday
    ];
    const dayCounts = failureDayCounts(logs);
    const topDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0][0];
    expect(topDay).toBe("Monday");
  });

  it("computes failure rate correctly", () => {
    const total = 30;
    const failures = 9;
    const rate = failures / total;
    expect(rate).toBeCloseTo(0.3, 5);
  });

  it("computes streak correctly from sorted dates", () => {
    const completedDates = ["2024-01-01", "2024-01-02", "2024-01-03", "2024-01-05"];
    expect(currentStreak(completedDates, "2024-01-05")).toBe(1); // gap on Jan 4
    expect(currentStreak(completedDates.slice(0, 3), "2024-01-03")).toBe(3);
  });

  it("computes best streak correctly", () => {
    const dates = ["2024-01-01", "2024-01-02", "2024-01-03", "2024-01-05", "2024-01-06"];
    expect(bestStreak(dates)).toBe(3);
  });

  it("returns 0 streak for empty date list", () => {
    expect(currentStreak([], "2024-01-05")).toBe(0);
    expect(bestStreak([])).toBe(0);
  });

  it("computes completion rate grouped by time of day", () => {
    const logs = [
      { hour: 7, completed: true },
      { hour: 7, completed: true },
      { hour: 7, completed: false },
      { hour: 20, completed: true },
      { hour: 20, completed: false },
      { hour: 20, completed: false },
    ];
    const byHour = groupCompletionByHour(logs);
    expect(byHour[7]).toBeCloseTo(2 / 3, 5);
    expect(byHour[20]).toBeCloseTo(1 / 3, 5);
  });

  it("recommends best time of day based on completion rate", () => {
    const byHour: Record<number, number> = { 7: 0.9, 12: 0.5, 20: 0.3 };
    const best = Object.entries(byHour).sort((a, b) => b[1] - a[1])[0][0];
    expect(best).toBe("7");
  });
});

// Pure helpers
function failureDayCounts(logs: { date: string; completed: boolean }[]): Record<string, number> {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const counts: Record<string, number> = {};
  for (const log of logs) {
    if (!log.completed) {
      const day = days[new Date(log.date).getDay()];
      counts[day] = (counts[day] ?? 0) + 1;
    }
  }
  return counts;
}

function currentStreak(sortedDates: string[], today: string): number {
  if (sortedDates.length === 0) return 0;
  const reversed = [...sortedDates].reverse();
  if (reversed[0] !== today) return 0;
  let streak = 1;
  for (let i = 1; i < reversed.length; i++) {
    const prev = new Date(reversed[i - 1]);
    const curr = new Date(reversed[i]);
    const diff = (prev.getTime() - curr.getTime()) / 86400000;
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

function bestStreak(sortedDates: string[]): number {
  if (sortedDates.length === 0) return 0;
  let best = 1;
  let current = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(sortedDates[i - 1]);
    const curr = new Date(sortedDates[i]);
    const diff = (curr.getTime() - prev.getTime()) / 86400000;
    if (diff === 1) {
      current++;
      best = Math.max(best, current);
    } else {
      current = 1;
    }
  }
  return best;
}

function groupCompletionByHour(
  logs: { hour: number; completed: boolean }[]
): Record<number, number> {
  const totals: Record<number, number> = {};
  const success: Record<number, number> = {};
  for (const log of logs) {
    totals[log.hour] = (totals[log.hour] ?? 0) + 1;
    if (log.completed) success[log.hour] = (success[log.hour] ?? 0) + 1;
  }
  const result: Record<number, number> = {};
  for (const h of Object.keys(totals)) {
    const hour = Number(h);
    result[hour] = (success[hour] ?? 0) / totals[hour];
  }
  return result;
}
