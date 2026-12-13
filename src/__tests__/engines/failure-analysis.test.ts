import { describe, it, expect } from "vitest";
import { analyzeHabitFailures } from "@/lib/engines/failure-analysis";

describe("Failure Analysis Engine (real module)", () => {
  const habits = [{ id: "h1", name: "Meditation", icon: "🧘" }];

  it("returns empty array when fewer than 7 logs exist", () => {
    const res = analyzeHabitFailures(
      habits,
      [
        { habitId: "h1", date: "2026-12-01", status: "failed", failureReason: "busy" },
        { habitId: "h1", date: "2026-12-02", status: "completed", failureReason: null },
      ],
      []
    );
    expect(res).toEqual([]);
  });

  it("identifies peak failure day and top failure reasons", () => {
    // 2026-12-07 and 2026-12-14 are Mondays
    const logs = [
      { habitId: "h1", date: "2026-12-07", status: "failed", failureReason: "busy" },
      { habitId: "h1", date: "2026-12-14", status: "failed", failureReason: "busy" },
      { habitId: "h1", date: "2026-12-08", status: "completed", failureReason: null },
      { habitId: "h1", date: "2026-12-09", status: "completed", failureReason: null },
      { habitId: "h1", date: "2026-12-10", status: "completed", failureReason: null },
      { habitId: "h1", date: "2026-12-11", status: "completed", failureReason: null },
      { habitId: "h1", date: "2026-12-12", status: "completed", failureReason: null },
    ];

    const res = analyzeHabitFailures(habits, logs, []);
    expect(res).toHaveLength(1);
    expect(res[0].peakFailureDay).toBe("Monday");
    expect(res[0].peakFailureDayRate).toBe(100);
    expect(res[0].topReasons[0]).toEqual({ reason: "busy", count: 2, percentage: 100 });
  });

  it("handles 0 failures gracefully with a positive recommendation", () => {
    const logs = Array.from({ length: 7 }, (_, i) => ({
      habitId: "h1",
      date: `2026-12-0${i + 1}`,
      status: "completed",
      failureReason: null,
    }));

    const res = analyzeHabitFailures(habits, logs, []);
    expect(res).toHaveLength(1);
    expect(res[0].failureRate).toBe(0);
    expect(res[0].recommendation).toContain("Perfect record");
  });
});
