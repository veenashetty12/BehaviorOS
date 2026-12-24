import { describe, it, expect } from "vitest";
import { getTodayForTimezone, getLastNDays, isValidTimezone } from "@/lib/timezone";

describe("Timezone utilities (real module)", () => {
  it("returns midnight UTC for the user's calendar day", () => {
    const todayIst = getTodayForTimezone("Asia/Kolkata");
    expect(todayIst).toBeInstanceOf(Date);
    expect(todayIst.getUTCHours()).toBe(0);
    expect(todayIst.getUTCMinutes()).toBe(0);
    expect(todayIst.getUTCSeconds()).toBe(0);
  });

  it("supports different IANA timezones", () => {
    const utc = getTodayForTimezone("UTC");
    const ny = getTodayForTimezone("America/New_York");
    expect(utc).toBeInstanceOf(Date);
    expect(ny).toBeInstanceOf(Date);
  });

  it("returns N consecutive YYYY-MM-DD strings ending today", () => {
    const days = getLastNDays(7, "Asia/Kolkata");
    expect(days).toHaveLength(7);
    for (const d of days) {
      expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    // Strictly increasing by 1 day
    for (let i = 1; i < days.length; i++) {
      const diff = (new Date(days[i]).getTime() - new Date(days[i - 1]).getTime()) / 86400000;
      expect(diff).toBe(1);
    }
  });

  it("validates IANA timezones and falls back safely on invalid timezones", () => {
    expect(isValidTimezone("Asia/Kolkata")).toBe(true);
    expect(isValidTimezone("America/New_York")).toBe(true);
    expect(isValidTimezone("Invalid/Timezone_XYZ")).toBe(false);
    expect(getTodayForTimezone("Invalid/Timezone_XYZ")).toBeInstanceOf(Date);
  });
});
