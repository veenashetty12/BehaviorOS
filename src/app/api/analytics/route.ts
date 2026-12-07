import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { apiGuard, isGuardError } from "@/lib/api-guard";
import { getCached, setCached } from "@/lib/cache";

// GET /api/analytics — returns chart data for analytics page
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const cacheKey = `analytics:${userId}`;
    const cached = await getCached<Record<string, unknown>>(cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }
    // Get all check-ins (last 30 days max)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const [checkins, habits, habitLogs] = await Promise.all([
      prisma.dailyCheckin.findMany({
        where: { userId, date: { gte: thirtyDaysAgo } },
        orderBy: { date: "asc" },
        select: { date: true, mood: true, energyLevel: true, sleepHours: true },
      }),
      prisma.habit.findMany({
        where: { userId, isArchived: false },
        select: { id: true, name: true, habitType: true, icon: true, color: true },
      }),
      prisma.habitLog.findMany({
        where: { userId, date: { gte: thirtyDaysAgo } },
        select: { habitId: true, date: true, status: true },
      }),
    ]);

    const totalCheckins = checkins.length;

    // ── Mood distribution ──
    const moodCounts: Record<string, number> = {};
    for (const c of checkins) {
      moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
    }

    // ── Daily trends (date → { mood, energy, sleep, completionRate }) ──
    const dailyTrends = checkins.map(c => {
      const dateStr = new Date(c.date).toISOString().split("T")[0];
      const dayLogs = habitLogs.filter(
        l => new Date(l.date).toISOString().split("T")[0] === dateStr
      );
      const totalLogs = dayLogs.length;
      const doneLogs = dayLogs.filter(l => l.status === "completed" || l.status === "avoided").length;

      return {
        date: dateStr,
        mood: c.mood,
        energy: c.energyLevel,
        sleep: c.sleepHours,
        completionRate: totalLogs > 0 ? Math.round((doneLogs / totalLogs) * 100) : null,
      };
    });

    // ── Per-habit completion rates ──
    const habitStats = habits.map(h => {
      const logs = habitLogs.filter(l => l.habitId === h.id);
      const total = logs.length;
      const done = logs.filter(l => l.status === "completed" || l.status === "avoided").length;
      const failed = logs.filter(l => l.status === "failed").length;
      return {
        id: h.id,
        name: h.name,
        icon: h.icon,
        color: h.color,
        habitType: h.habitType,
        totalLogs: total,
        completionRate: total > 0 ? Math.round((done / total) * 100) : 0,
        failureRate: total > 0 ? Math.round((failed / total) * 100) : 0,
      };
    });

    // ── Sleep vs completion correlation (simple) ──
    const sleepBuckets: Record<string, { total: number; completed: number }> = {
      "<6h": { total: 0, completed: 0 },
      "6-7h": { total: 0, completed: 0 },
      "7-8h": { total: 0, completed: 0 },
      "8h+": { total: 0, completed: 0 },
    };

    for (const trend of dailyTrends) {
      if (trend.completionRate === null) continue;
      const bucket =
        trend.sleep < 6 ? "<6h" :
        trend.sleep < 7 ? "6-7h" :
        trend.sleep < 8 ? "7-8h" : "8h+";
      sleepBuckets[bucket].total++;
      sleepBuckets[bucket].completed += trend.completionRate;
    }

    const sleepVsCompletion = Object.entries(sleepBuckets).map(([range, data]) => ({
      range,
      avgCompletion: data.total > 0 ? Math.round(data.completed / data.total) : 0,
      days: data.total,
    }));

    // ── Averages ──
    const avgEnergy = totalCheckins > 0
      ? Math.round((checkins.reduce((s, c) => s + c.energyLevel, 0) / totalCheckins) * 10) / 10
      : 0;
    const avgSleep = totalCheckins > 0
      ? Math.round((checkins.reduce((s, c) => s + c.sleepHours, 0) / totalCheckins) * 10) / 10
      : 0;

    const payload = {
      totalCheckins,
      moodCounts,
      dailyTrends,
      habitStats,
      sleepVsCompletion,
      avgEnergy,
      avgSleep,
    };

    await setCached(cacheKey, payload, 300);

    return NextResponse.json({
      success: true,
      data: payload,
    });
  } catch (err) {
    console.error('[analytics API]', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
