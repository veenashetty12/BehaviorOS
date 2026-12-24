// ── Timezone-aware date utilities ──
// All "today" calculations must use the user's timezone, not server's

/**
 * Get today's date at midnight in the user's timezone.
 * Returns a Date object set to midnight UTC for that calendar day.
 *
 * Example: User in IST at 11:30 PM → July 30 (not July 31 UTC)
 */
export function isValidTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function getTodayForTimezone(timezone: string = "Asia/Kolkata"): Date {
  // Get current date string in user's timezone, falling back to UTC if invalid
  let dateStr: string;
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    dateStr = formatter.format(new Date()); // "2026-07-30"
  } catch {
    dateStr = new Date().toISOString().split("T")[0];
  }

  // Parse as UTC midnight
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * Get last N days as date strings (YYYY-MM-DD) in user's timezone.
 */
export function getLastNDays(n: number, timezone: string = "Asia/Kolkata"): string[] {
  const today = getTodayForTimezone(timezone);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - (n - 1 - i));
    return d.toISOString().split("T")[0];
  });
}
