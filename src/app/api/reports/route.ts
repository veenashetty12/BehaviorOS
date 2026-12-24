import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { apiGuard, isGuardError } from "@/lib/api-guard";
import { getCached, setCached } from "@/lib/cache";
import { AI_COACHING_ENABLED } from "@/lib/plan";

// GET /api/reports?offset=0 — generate weekly behavior report (offset 0 = current, 1 = last week, etc.)
export async function GET(req: NextRequest) {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const { searchParams } = new URL(req.url);
    const weekOffset = Math.max(0, parseInt(searchParams.get("offset") || "0", 10) || 0);

    const now = new Date();
    const endDate = new Date(now);
    endDate.setDate(now.getDate() - (weekOffset * 7));
    endDate.setHours(23, 59, 59, 999);

    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);

    const [checkins, habits, habitLogs, totalCheckins] = await Promise.all([
      prisma.dailyCheckin.findMany({
        where: { userId, date: { gte: startDate, lte: endDate } },
        orderBy: { date: "asc" },
      }),
      prisma.habit.findMany({
        where: { userId, isArchived: false },
      }),
      prisma.habitLog.findMany({
        where: { userId, date: { gte: startDate, lte: endDate } },
      }),
      prisma.dailyCheckin.count({ where: { userId } }),
    ]);

    // Not enough data
    if (totalCheckins < 3) {
      return NextResponse.json({
        success: true,
        data: {
          ready: false,
          gated: true,
          daysNeeded: Math.max(0, 3 - totalCheckins),
          totalDays: totalCheckins,
          totalCheckins,
        },
      });
    }

    // ── Compute weekly stats ──
    const avgEnergy = checkins.length > 0
      ? Math.round((checkins.reduce((s, c) => s + c.energyLevel, 0) / checkins.length) * 10) / 10
      : 0;
    const avgSleep = checkins.length > 0
      ? Math.round((checkins.reduce((s, c) => s + c.sleepHours, 0) / checkins.length) * 10) / 10
      : 0;

    // Mood breakdown
    const moodCounts: Record<string, number> = {};
    for (const c of checkins) {
      moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
    }
    const dominantMood = Object.entries(moodCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || "neutral";

    // Per-habit performance
    const habitPerformance = habits.map(h => {
      const logs = habitLogs.filter(l => l.habitId === h.id);
      const total = logs.length;
      const done = logs.filter(l => l.status === "completed" || l.status === "avoided").length;
      const failed = logs.filter(l => l.status === "failed").length;
      const rate = total > 0 ? Math.round((done / total) * 100) : 0;
      // Top failure reason
      const reasons = logs.filter(l => l.failureReason).map(l => l.failureReason);
      const reasonCounts: Record<string, number> = {};
      for (const r of reasons) {
        if (r) reasonCounts[r] = (reasonCounts[r] || 0) + 1;
      }
      const topReason = Object.entries(reasonCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || null;

      return {
        name: h.name,
        icon: h.icon,
        color: h.color,
        habitType: h.habitType,
        completionRate: rate,
        failureRate: total > 0 ? Math.round((failed / total) * 100) : 0,
        totalLogs: total,
        topFailureReason: topReason,
      };
    });

    // Best and worst habit
    const sorted = [...habitPerformance].sort((a, b) => b.completionRate - a.completionRate);
    const bestHabit = sorted[0] || null;
    const worstHabit = sorted.length > 1 ? sorted[sorted.length - 1] : null;

    // ── Generate insights (rule-based, no LLM needed) ──
    const insights: { type: "positive" | "warning" | "insight"; text: string }[] = [];

    // Sleep insight
    if (avgSleep < 6) {
      insights.push({ type: "warning", text: `You averaged ${avgSleep}h sleep this week. That's below the 7h minimum for optimal habit performance. Your failure rate likely increased because of this.` });
    } else if (avgSleep >= 7.5) {
      insights.push({ type: "positive", text: `Great sleep week — ${avgSleep}h average. This directly supports your habit consistency.` });
    }

    // Energy insight
    if (avgEnergy <= 4) {
      insights.push({ type: "warning", text: `Your average energy was ${avgEnergy}/10 — consistently low. Consider whether sleep quality, diet, or stress is the root cause.` });
    } else if (avgEnergy >= 7) {
      insights.push({ type: "positive", text: `Energy averaged ${avgEnergy}/10 — you were in a good zone this week.` });
    }

    // Mood insight
    if (dominantMood === "stressed" || dominantMood === "tired") {
      insights.push({ type: "warning", text: `Your dominant mood was "${dominantMood}" — this correlates with higher habit failure rates. What changed this week?` });
    } else if (dominantMood === "happy" || dominantMood === "excited") {
      insights.push({ type: "positive", text: `Dominant mood: ${dominantMood}. Positive mood strongly correlates with habit success.` });
    }

    // Best/worst habit insight
    if (bestHabit && bestHabit.completionRate >= 80) {
      insights.push({ type: "positive", text: `${bestHabit.icon || "📌"} ${bestHabit.name} — ${bestHabit.completionRate}% success rate. This is your strongest habit. Keep it as an anchor.` });
    }
    if (worstHabit && worstHabit.completionRate < 50 && worstHabit.totalLogs > 0) {
      const reasonText = worstHabit.topFailureReason ? ` Top reason: "${worstHabit.topFailureReason}".` : "";
      insights.push({ type: "warning", text: `${worstHabit.icon || "📌"} ${worstHabit.name} — only ${worstHabit.completionRate}% success rate.${reasonText} Consider making this habit smaller or moving it to a different time.` });
    }

    // Overall completion insight
    const overallRate = habitPerformance.length > 0
      ? Math.round(habitPerformance.reduce((s, h) => s + h.completionRate, 0) / habitPerformance.length)
      : 0;

    if (overallRate >= 80) {
      insights.push({ type: "positive", text: `Overall ${overallRate}% completion — exceptional week. You're building real behavioral momentum.` });
    } else if (overallRate >= 50) {
      insights.push({ type: "insight", text: `Overall ${overallRate}% completion — solid but room to improve. Focus on your weakest habit next week.` });
    } else if (overallRate > 0) {
      insights.push({ type: "insight", text: `Overall ${overallRate}% completion — below target. Consider reducing to 2-3 habits and nailing consistency before adding more.` });
    }

    // Sleep ↔ completion correlation
    const lowSleepDays = checkins.filter(c => c.sleepHours < 6);
    const goodSleepDays = checkins.filter(c => c.sleepHours >= 7);
    if (lowSleepDays.length >= 2 && goodSleepDays.length >= 2) {
      const lowSleepCompletion = getCompletionForDays(lowSleepDays, habitLogs);
      const goodSleepCompletion = getCompletionForDays(goodSleepDays, habitLogs);
      if (goodSleepCompletion - lowSleepCompletion > 20) {
        insights.push({ type: "insight", text: `When you sleep 7h+, your completion rate is ${goodSleepCompletion}%. When under 6h, it drops to ${lowSleepCompletion}%. Sleep is your biggest lever.` });
      }
    }

    const mappedBreakdown = habitPerformance.map((h) => ({
      name: h.name,
      icon: h.icon || "📌",
      completionRate: h.completionRate,
      trend: h.completionRate >= 65 ? "up" : h.completionRate >= 40 ? "neutral" : "down",
      failureReason: h.topFailureReason,
    }));

    const mappedInsights = insights.map((ins) => {
      let title = "Behavioral Pattern";
      if (ins.type === "positive") title = "High Consistency Lever";
      if (ins.type === "warning") title = "At-Risk Friction Point";
      if (ins.type === "insight") title = "Biometric Correlation";
      return {
        type: ins.type,
        title,
        description: ins.text,
        text: ins.text,
      };
    });

    // AI coaching narrative (cached weekly per user; gracefully degraded if OPENAI_API_KEY absent)
    const weekOf = startDate.toISOString().split("T")[0];
    const aiCacheKey = `ai-report:${userId}:${weekOf}`;
    let coachingNarrative = (await getCached<string>(aiCacheKey)) ?? "";

    if (!coachingNarrative) {
      const existingReport = await prisma.weeklyReport.findUnique({
        where: { userId_weekStartDate: { userId, weekStartDate: startDate } },
        select: { fullReportJson: true },
      });
      const storedNarrative = (existingReport?.fullReportJson as { coachingNarrative?: string } | null)
        ?.coachingNarrative;
      if (storedNarrative) {
        coachingNarrative = storedNarrative;
        await setCached(aiCacheKey, coachingNarrative, 7 * 24 * 60 * 60);
      }
    }

    if (!coachingNarrative && AI_COACHING_ENABLED && process.env.OPENAI_API_KEY) {
      try {
        const [{ generateWeeklyCoachingReport }, userCorrelations] = await Promise.all([
          import("@/lib/ai"),
          prisma.correlation.findMany({
            where: { userId },
            orderBy: { confidence: "desc" },
            take: 3,
            select: { variableA: true, correlationValue: true, insight: true },
          }),
        ]);
        coachingNarrative = await generateWeeklyCoachingReport({
          userName: "Member",
          weekOf,
          avgSleep: avgSleep || null,
          avgEnergy: avgEnergy || null,
          dominantMood: dominantMood || null,
          overallCompletion: overallRate,
          bestHabit: bestHabit ? { name: bestHabit.name, rate: bestHabit.completionRate } : null,
          worstHabit: worstHabit
            ? { name: worstHabit.name, rate: worstHabit.completionRate, topReason: worstHabit.topFailureReason }
            : null,
          correlations: userCorrelations.map((c) => ({
            factor: c.variableA,
            correlation: c.correlationValue,
            insight: c.insight,
          })),
          failurePatterns: [],
        });

        if (coachingNarrative) {
          const paragraphs = coachingNarrative.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
          const keyInsight = paragraphs[0] ?? coachingNarrative;
          const recommendation = paragraphs[1] ?? paragraphs[0] ?? null;

          await Promise.allSettled([
            setCached(aiCacheKey, coachingNarrative, 7 * 24 * 60 * 60),
            prisma.weeklyReport.upsert({
              where: { userId_weekStartDate: { userId, weekStartDate: startDate } },
              update: { keyInsight, recommendation, fullReportJson: { coachingNarrative } },
              create: {
                userId,
                weekStartDate: startDate,
                weekEndDate: endDate,
                productivityScore: overallRate,
                keyInsight,
                recommendation,
                fullReportJson: { coachingNarrative },
              },
            }),
          ]);
        }
      } catch (err) {
        console.error("[reports] AI coaching error:", err);
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        ready: true,
        gated: false,
        weekOf: startDate.toISOString().split("T")[0],
        weekStart: startDate.toISOString().split("T")[0],
        weekEnd: endDate.toISOString().split("T")[0],
        weekOffset,
        daysLogged: checkins.length,
        totalDays: totalCheckins,
        summary: {
          avgEnergy,
          avgSleep,
          dominantMood,
          completionRate: overallRate,
          overallCompletionRate: overallRate,
        },
        habitPerformance,
        habitBreakdown: mappedBreakdown,
        insights: mappedInsights,
        bestHabit,
        worstHabit,
        coachingNarrative,
      },
    });
  } catch (err) {
    console.error('[reports API]', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}

// Helper: average completion rate for a set of check-in days
function getCompletionForDays(
  checkins: { date: Date }[],
  habitLogs: { date: Date; status: string }[]
): number {
  let total = 0;
  let done = 0;
  for (const c of checkins) {
    const dateStr = new Date(c.date).toISOString().split("T")[0];
    const dayLogs = habitLogs.filter(
      l => new Date(l.date).toISOString().split("T")[0] === dateStr
    );
    total += dayLogs.length;
    done += dayLogs.filter(l => l.status === "completed" || l.status === "avoided").length;
  }
  return total > 0 ? Math.round((done / total) * 100) : 0;
}
