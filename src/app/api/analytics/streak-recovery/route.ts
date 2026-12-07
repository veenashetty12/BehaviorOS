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
    const today = formatInTz(new Date(), tz);
    const yesterday = formatInTz(subtractDays(new Date(), 1), tz);

    const habits = await prisma.habit.findMany({
      where: { userId, isArchived: false },
      select: {
        id: true,
        name: true,
        color: true,
      },
    });

    // Fetch logs separately for better type safety
    const thirtyDaysAgo = subtractDays(new Date(), 90);
    const allLogs = await prisma.habitLog.findMany({
      where: {
        userId,
        status: "completed",
        date: { gte: thirtyDaysAgo },
      },
      select: { habitId: true, date: true },
    });

    // Group logs by habitId
    const logsByHabit = new Map<string, string[]>();
    for (const log of allLogs) {
      const dateStr = new Date(log.date).toISOString().split("T")[0];
      if (!logsByHabit.has(log.habitId)) logsByHabit.set(log.habitId, []);
      logsByHabit.get(log.habitId)!.push(dateStr);
    }

    const recoveryItems = habits
      .map((habit) => {
        const completedDates = (logsByHabit.get(habit.id) ?? []).sort();
        const lastCompleted = completedDates[completedDates.length - 1];

        if (!lastCompleted) return null;

        const datesBeforeToday = completedDates.filter((d) => d < today);
        const streak = computeCurrentStreakFromDates(datesBeforeToday);
        const bestStreak = computeBestStreak(completedDates);

        const missedYesterday = lastCompleted < yesterday;
        const checkedInToday = completedDates.includes(today);

        if (!missedYesterday && checkedInToday) return null;
        if (streak === 0 && datesBeforeToday.length < 3) return null;

        const daysMissed = daysBetween(lastCompleted, today);

        return {
          habitId: habit.id,
          habitName: habit.name,
          habitColor: habit.color,
          lastCompleted,
          streak,
          bestStreak,
          daysMissed,
          checkedInToday,
          missedYesterday,
          message: generateRecoveryMessage({ habitName: habit.name, streak, daysMissed, bestStreak }),
        };
      })
      .filter(
        (
          item
        ): item is {
          habitId: string;
          habitName: string;
          habitColor: string;
          lastCompleted: string;
          streak: number;
          bestStreak: number;
          daysMissed: number;
          checkedInToday: boolean;
          missedYesterday: boolean;
          message: string;
        } => item !== null
      );

    const thirtyDaysAgoCount = subtractDays(new Date(), 30);
    const totalActiveDays = await prisma.habitLog.count({
      where: { userId, status: "completed", date: { gte: thirtyDaysAgoCount } },
    });

    return NextResponse.json({
      data: {
        recoveryItems,
        hasBreaks: recoveryItems.length > 0,
        totalActiveDaysLast30: totalActiveDays,
      },
    });
  } catch (err) {
    logError("streak-recovery GET", err);
    return NextResponse.json({ error: "Failed to fetch streak recovery data" }, { status: 500 });
  }
}

function generateRecoveryMessage({
  habitName,
  streak,
  daysMissed,
  bestStreak,
}: {
  habitName: string;
  streak: number;
  daysMissed: number;
  bestStreak: number;
}): string {
  if (daysMissed === 1 && streak >= 7) {
    return `Your ${streak}-day ${habitName} streak is at risk — check in today to protect it!`;
  }
  if (daysMissed === 1) {
    return `You missed ${habitName} yesterday. Today's a fresh start!`;
  }
  if (daysMissed <= 3 && streak >= 14) {
    return `Your ${streak}-day ${habitName} streak broke ${daysMissed} days ago. Build back — your best is ${bestStreak} days!`;
  }
  if (daysMissed <= 7) {
    return `${habitName} has been quiet for ${daysMissed} days. Every day back counts.`;
  }
  return `Ready to restart ${habitName}? You've done it before — ${bestStreak}-day best streak!`;
}

function computeCurrentStreakFromDates(sortedDates: string[]): number {
  if (sortedDates.length === 0) return 0;
  let streak = 1;
  for (let i = sortedDates.length - 1; i > 0; i--) {
    const diff = daysBetween(sortedDates[i - 1], sortedDates[i]);
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

function computeBestStreak(sortedDates: string[]): number {
  if (sortedDates.length === 0) return 0;
  let best = 1;
  let current = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    if (daysBetween(sortedDates[i - 1], sortedDates[i]) === 1) {
      current++;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

function daysBetween(a: string, b: string): number {
  return Math.abs(Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000));
}

function subtractDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() - n);
  return result;
}

function formatInTz(date: Date, tz: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const yr = parts.find((p) => p.type === "year")?.value ?? "";
    const mo = parts.find((p) => p.type === "month")?.value ?? "";
    const dy = parts.find((p) => p.type === "day")?.value ?? "";
    return `${yr}-${mo}-${dy}`;
  } catch {
    return date.toISOString().split("T")[0];
  }
}
