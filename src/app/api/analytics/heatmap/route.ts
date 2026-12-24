import { NextRequest, NextResponse } from "next/server";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const tz = req.nextUrl.searchParams.get("tz") ?? "UTC";
    const currentYear = new Date().getFullYear();
    const rawYear = req.nextUrl.searchParams.get("year");
    const parsedYear = rawYear ? Number(rawYear) : currentYear;
    const year = Number.isInteger(parsedYear) && parsedYear >= 2020 && parsedYear <= currentYear + 1
      ? parsedYear
      : currentYear;

    const startDate = new Date(`${year}-01-01T00:00:00Z`);
    const endDate = new Date(`${year + 1}-01-01T00:00:00Z`);

    const [habits, logs] = await Promise.all([
      prisma.habit.findMany({
        where: { userId, isArchived: false },
        select: { id: true, name: true, color: true },
      }),
      prisma.habitLog.findMany({
        where: {
          userId,
          date: { gte: startDate, lt: endDate },
          status: "completed",
        },
        select: { date: true, habitId: true },
      }),
    ]);

    if (habits.length === 0) {
      return NextResponse.json({ data: { days: [], habits, year } });
    }

    const habitCount = habits.length;

    // Build a map: date string → count of completed habits
    const dateMap = new Map<string, number>();
    for (const log of logs) {
      const dateStr = new Date(log.date).toISOString().split("T")[0];
      dateMap.set(dateStr, (dateMap.get(dateStr) ?? 0) + 1);
    }

    // Build 365-day array
    const days: Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }> = [];
    const cursor = new Date(startDate);
    const now = new Date();

    while (cursor < endDate && cursor <= now) {
      let dateStr: string;
      try {
        const parts = new Intl.DateTimeFormat("en-CA", {
          timeZone: tz,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).formatToParts(cursor);
        const yr = parts.find((p) => p.type === "year")?.value ?? "";
        const mo = parts.find((p) => p.type === "month")?.value ?? "";
        const dy = parts.find((p) => p.type === "day")?.value ?? "";
        dateStr = `${yr}-${mo}-${dy}`;
      } catch {
        dateStr = cursor.toISOString().split("T")[0];
      }

      const count = dateMap.get(dateStr) ?? 0;
      const ratio = count / habitCount;
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (ratio > 0 && ratio <= 0.25) level = 1;
      else if (ratio > 0.25 && ratio <= 0.5) level = 2;
      else if (ratio > 0.5 && ratio <= 0.75) level = 3;
      else if (ratio > 0.75) level = 4;

      days.push({ date: dateStr, count, level });
      cursor.setDate(cursor.getDate() + 1);
    }

    const totalActive = days.filter((d) => d.count > 0).length;
    const perfectDays = days.filter((d) => d.level === 4).length;
    const longestStreak = computeLongestStreak(days);
    const currentStreak = computeCurrentStreak(days);

    return NextResponse.json({
      data: {
        year,
        days,
        habits,
        stats: {
          totalActive,
          perfectDays,
          longestStreak,
          currentStreak,
          totalDays: days.length,
          completionRate: days.length > 0 ? Math.round((totalActive / days.length) * 100) : 0,
        },
      },
    });
  } catch (err) {
    logError("heatmap GET", err);
    return NextResponse.json({ error: "Failed to fetch heatmap data" }, { status: 500 });
  }
}

function computeLongestStreak(days: Array<{ count: number }>): number {
  let best = 0;
  let current = 0;
  for (const d of days) {
    if (d.count > 0) { current++; best = Math.max(best, current); }
    else { current = 0; }
  }
  return best;
}

function computeCurrentStreak(days: Array<{ count: number }>): number {
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) streak++;
    else break;
  }
  return streak;
}
