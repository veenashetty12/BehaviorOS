import { NextResponse } from "next/server";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

type TimeBucket = "morning" | "afternoon" | "evening" | "night";

interface BucketStat {
  bucket: TimeBucket;
  label: string;
  emoji: string;
  total: number;
  completed: number;
  rate: number;
}

const BUCKET_META: Record<TimeBucket, { label: string; emoji: string }> = {
  morning: { label: "Morning (5am–12pm)", emoji: "🌅" },
  afternoon: { label: "Afternoon (12pm–5pm)", emoji: "☀️" },
  evening: { label: "Evening (5pm–9pm)", emoji: "🌆" },
  night: { label: "Night (9pm–5am)", emoji: "🌙" },
};

function hourToBucket(hour: number): TimeBucket {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

/** GET /api/analytics/time-of-day — analyzes completion performance by time window */
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [user, logs] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { timezone: true },
      }),
      prisma.habitLog.findMany({
        where: {
          userId,
          date: { gte: thirtyDaysAgo },
        },
        select: {
          status: true,
          completedAt: true,
          habit: { select: { targetTime: true } },
        },
      }),
    ]);

    const tz = user?.timezone || "Asia/Kolkata";
    const totals: Record<TimeBucket, { total: number; completed: number }> = {
      morning: { total: 0, completed: 0 },
      afternoon: { total: 0, completed: 0 },
      evening: { total: 0, completed: 0 },
      night: { total: 0, completed: 0 },
    };

    for (const log of logs) {
      let bucket: TimeBucket | null = null;
      if (log.completedAt) {
        try {
          const hourStr = new Intl.DateTimeFormat("en-US", {
            timeZone: tz,
            hour: "numeric",
            hour12: false,
          }).format(new Date(log.completedAt));
          const hour = Number(hourStr) % 24;
          if (!Number.isNaN(hour)) bucket = hourToBucket(hour);
        } catch {
          bucket = hourToBucket(new Date(log.completedAt).getUTCHours());
        }
      } else if (
        log.habit.targetTime === "morning" ||
        log.habit.targetTime === "afternoon" ||
        log.habit.targetTime === "evening" ||
        log.habit.targetTime === "night"
      ) {
        bucket = log.habit.targetTime;
      }

      if (!bucket) continue;
      totals[bucket].total++;
      if (log.status === "completed" || log.status === "avoided") {
        totals[bucket].completed++;
      }
    }

    const buckets: BucketStat[] = (["morning", "afternoon", "evening", "night"] as TimeBucket[]).map(
      (bucket) => {
        const { total, completed } = totals[bucket];
        return {
          bucket,
          label: BUCKET_META[bucket].label,
          emoji: BUCKET_META[bucket].emoji,
          total,
          completed,
          rate: total > 0 ? Math.round((completed / total) * 100) : 0,
        };
      }
    );

    const activeBuckets = buckets.filter((b) => b.total >= 2);
    const bestBucket =
      activeBuckets.length > 0
        ? [...activeBuckets].sort((a, b) => b.rate - a.rate || b.completed - a.completed)[0]
        : null;

    return NextResponse.json({
      data: {
        buckets,
        bestWindow: bestBucket,
        totalSampled: logs.length,
      },
    });
  } catch (err) {
    logError("time-of-day GET", err);
    return NextResponse.json({ error: "Failed to analyze time-of-day performance" }, { status: 500 });
  }
}
