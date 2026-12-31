import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { getTodayForTimezone, getLastNDays } from "@/lib/timezone";
import { getCached, setCached } from "@/lib/cache";

// ── Risk score computation (server-side, rule-based v1 per docs) ──────────
interface RiskFactor {
  reason: string;
  weight: number;
}

function computeRiskScore(
  checkin: { mood: string; energyLevel: number; sleepHours: number } | null,
  recentLogs: { status: string }[]
): { score: number; level: string; factors: RiskFactor[]; dataPoints: number } {
  if (!checkin) {
    return { score: 0, level: "unknown", factors: [], dataPoints: 0 };
  }

  const factors: RiskFactor[] = [];
  let score = 0;

  // Sleep factor
  if (checkin.sleepHours < 6) {
    factors.push({ reason: `${checkin.sleepHours}h sleep — below 6h adds +25% failure risk`, weight: 25 });
    score += 25;
  } else if (checkin.sleepHours < 7) {
    factors.push({ reason: `${checkin.sleepHours}h sleep — slightly below optimal 7h`, weight: 10 });
    score += 10;
  }

  // Energy factor
  if (checkin.energyLevel <= 3) {
    factors.push({ reason: `Energy ${checkin.energyLevel}/10 — very low adds +20% risk`, weight: 20 });
    score += 20;
  } else if (checkin.energyLevel <= 5) {
    factors.push({ reason: `Energy ${checkin.energyLevel}/10 — below average`, weight: 10 });
    score += 10;
  }

  // Mood factor
  if (checkin.mood === "stressed" || checkin.mood === "tired") {
    factors.push({ reason: `Mood: ${checkin.mood} — adds +15% risk`, weight: 15 });
    score += 15;
  }

  // Recent failure streak factor
  const recentFailures = recentLogs.filter(l => l.status === "failed").length;
  if (recentFailures >= 2) {
    factors.push({ reason: `Failed ${recentFailures} times in the last 7 days — adds +20% risk`, weight: 20 });
    score += 20;
  }

  if (factors.length === 0) {
    factors.push({ reason: "All biometrics look good — low risk day", weight: 0 });
  }

  const level =
    score <= 30 ? "low" :
    score <= 60 ? "moderate" :
    score <= 80 ? "high" : "critical";

  return { score: Math.min(score, 100), level, factors, dataPoints: 1 };
}

// GET /api/dashboard — returns everything the dashboard needs in one call
export async function GET() {
  // Bug #1 + #2 + #10: auth + soft-delete + rate limit + logging
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const cacheKey = `dashboard:${userId}`;
    const cached = await getCached<Record<string, unknown>>(cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: cached, cached: true });
    }

    // Wave 1: user timezone + onboarding status
    const userRecord = await prisma.user.findUnique({
      where: { id: userId },
      select: { timezone: true, onboardingCompleted: true },
    });
    const tz = userRecord?.timezone || "Asia/Kolkata";
    const today = getTodayForTimezone(tz);
    const todayStr = today.toISOString().split("T")[0];
    const last7 = getLastNDays(7, tz);
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setUTCDate(today.getUTCDate() - 6);

    // Wave 2: fetch all dashboard data in a single parallel batch (no 3rd wave)
    const [habits, todayCheckin, weekLogs, totalCheckins, predictions, allCorrelations] = await Promise.all([
      prisma.habit.findMany({
        where: { userId, isArchived: false },
        orderBy: [{ habitType: "asc" }, { createdAt: "asc" }],
      }),
      prisma.dailyCheckin.findFirst({
        where: { userId, date: today },
      }),
      prisma.habitLog.findMany({
        where: {
          userId,
          date: { gte: sevenDaysAgo, lte: today },
        },
        select: { habitId: true, date: true, status: true, failureReason: true },
      }),
      prisma.dailyCheckin.count({ where: { userId } }),
      prisma.prediction.findMany({
        where: { userId, date: today },
        select: { habitId: true, riskScore: true, riskLevel: true, riskFactors: true },
        orderBy: { riskScore: "desc" },
      }),
      prisma.correlation.findMany({
        where: { userId },
        orderBy: { correlationValue: "desc" },
        take: 5,
        select: {
          variableA: true,
          variableB: true,
          correlationValue: true,
          sampleSize: true,
          insight: true,
          strengthLabel: true,
        },
      }),
    ]);

    // Derive todayLogs and topCorrelation in-memory instead of extra DB roundtrips
    const todayLogs = weekLogs.filter((l) => new Date(l.date).toISOString().split("T")[0] === todayStr);
    const topCorrelation = allCorrelations.find(
      (c) => c.strengthLabel === "moderate" || c.strengthLabel === "strong"
    ) ?? null;

    // Compute risk score server-side
    const recentFailureLogs = weekLogs.filter(l => l.status === "failed");
    const risk = computeRiskScore(todayCheckin, recentFailureLogs);

    // Bug #3: Pre-index weekLogs into Map for O(1) lookups instead of O(n) .find()
    const weekLogIndex = new Map<string, Map<string, string>>();
    for (const log of weekLogs) {
      const dateStr = new Date(log.date).toISOString().split("T")[0];
      if (!weekLogIndex.has(log.habitId)) {
        weekLogIndex.set(log.habitId, new Map());
      }
      weekLogIndex.get(log.habitId)!.set(dateStr, log.status);
    }

    // If today's predictions haven't been computed yet (e.g. before morning cron or first check-in),
    // compute and persist them now using the single Prediction Engine source of truth.
    let todayPredictions = predictions;
    if (habits.length > 0 && todayPredictions.length === 0) {
      const { predictRisks } = await import("@/lib/engines/prediction");
      const computed = await predictRisks(userId, tz);
      todayPredictions = computed.map((p) => ({
        habitId: p.habitId,
        riskScore: p.riskScore,
        riskLevel: p.riskLevel,
        riskFactors: p.riskFactors,
      }));
    }

    // Index today's engine predictions by habitId so habit rows and the alerts card always agree
    const predictionByHabit = new Map(todayPredictions.map((p) => [p.habitId, p]));

    // Build today's habit list with status + engine risk score
    const habitsWithStatus = habits.map(habit => {
      const log = todayLogs.find(l => l.habitId === habit.id);
      const enginePred = predictionByHabit.get(habit.id);

      return {
        id: habit.id,
        name: habit.name,
        category: habit.category,
        habitType: habit.habitType,
        color: habit.color,
        icon: habit.icon,
        status: log?.status ?? "pending",
        failureReason: log?.failureReason ?? null,
        riskScore: enginePred?.riskScore ?? 0,
        riskLevel: enginePred?.riskLevel ?? "low",
      };
    });

    // Build week grid using indexed lookups (O(1) per cell)
    const weekGrid: Record<string, Record<string, string>> = {};
    for (const habit of habits) {
      weekGrid[habit.id] = {};
      const habitIndex = weekLogIndex.get(habit.id);
      for (const day of last7) {
        weekGrid[habit.id][day] = habitIndex?.get(day) ?? "missed";
      }
    }

    // Streak using indexed date lookups
    const logsByDate = new Map<string, number>();
    for (const log of weekLogs) {
      const dateStr = new Date(log.date).toISOString().split("T")[0];
      logsByDate.set(dateStr, (logsByDate.get(dateStr) || 0) + 1);
    }

    let streak = 0;
    for (let i = 6; i >= 0; i--) {
      const day = last7[i];
      if ((logsByDate.get(day) || 0) === 0) break;
      streak++;
    }

    // Data gating
    const MIN_DAYS_RISK = 7;
    const MIN_DAYS_CORRELATION = 21;

    // Map predictions to include habit names (using pre-indexed Map)
    const habitById = new Map(habits.map((h) => [h.id, h]));
    const predictionData = todayPredictions.map(p => {
      const habit = habitById.get(p.habitId);
      return {
        habitId: p.habitId,
        habitName: habit?.name || "Unknown",
        habitIcon: habit?.icon || "📌",
        riskScore: p.riskScore,
        riskLevel: p.riskLevel,
        riskFactors: typeof p.riskFactors === "string" ? JSON.parse(p.riskFactors) : p.riskFactors || [],
        recommendation: null,
      };
    });

    const payload = {
      habits: habitsWithStatus,
      checkin: todayCheckin,
      risk: {
        ...risk,
        gated: totalCheckins < MIN_DAYS_RISK,
        daysUntilRisk: Math.max(0, MIN_DAYS_RISK - totalCheckins),
      },
      weekGrid,
      last7Days: last7,
      streak,
      totalCheckins,
      // Legacy single correlation (backward compat)
      correlation: totalCheckins >= MIN_DAYS_CORRELATION && topCorrelation ? {
        insight: topCorrelation.insight,
        strengthLabel: topCorrelation.strengthLabel,
        sampleSize: topCorrelation.sampleSize,
      } : null,
      correlationDaysNeeded: Math.max(0, MIN_DAYS_CORRELATION - totalCheckins),
      // New: full intelligence data
      predictions: predictionData,
      correlations: allCorrelations,
      onboardingCompleted: userRecord?.onboardingCompleted ?? false,
    };

    await setCached(cacheKey, payload, 60);

    return NextResponse.json({
      success: true,
      data: payload,
    });
  } catch (err) {
    // Bug #9: Sanitized error logging
    logError("dashboard", err);
    return NextResponse.json({
      success: true,
      data: {
        habits: [],
        checkin: null,
        risk: { score: 0, level: "low", factors: [], dataPoints: 0, gated: true, daysUntilRisk: 7 },
        weekGrid: {},
        last7Days: [],
        streak: 0,
        totalCheckins: 0,
        correlation: null,
        correlationDaysNeeded: 21,
        predictions: [],
        correlations: [],
        onboardingCompleted: true,
      },
    });
  }
}
