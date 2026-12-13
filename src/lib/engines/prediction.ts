import { prisma } from "@/lib/db";
import { logError } from "@/lib/api-guard";

// ── Prediction Engine v1 ──
// Predicts today's failure risk per habit using rule-based + data-driven scoring
// Server-side — returns small JSON for mobile

export interface HabitPrediction {
  habitId: string;
  habitName: string;
  habitIcon: string;
  riskScore: number; // 0-100
  riskLevel: "low" | "moderate" | "high" | "critical";
  riskFactors: { factor: string; impact: number }[];
  recommendation: string | null;
}

export interface PredictionHabitInput {
  id: string;
  name: string;
  icon: string | null;
  habitType: string;
}

export interface PredictionCheckinInput {
  mood: string;
  energyLevel: number;
  sleepHours: number;
}

export interface PredictionLogInput {
  habitId: string;
  date: Date | string;
  status: string;
}

/** Pure risk-scoring function for a single habit — testable without DB */
export function scoreHabitRisk(params: {
  habit: PredictionHabitInput;
  todayCheckin: PredictionCheckinInput | null;
  recentLogs: PredictionLogInput[];
  monthLogs: PredictionLogInput[];
  todayDow: string;
}): HabitPrediction {
  const { habit, todayCheckin, recentLogs, monthLogs, todayDow } = params;
  const factors: { factor: string; impact: number }[] = [];
  let score = 0;

  // ── Factor 1: Today's biometrics ──
  if (todayCheckin) {
    if (todayCheckin.sleepHours < 6) {
      factors.push({ factor: `${todayCheckin.sleepHours}h sleep (below 6h)`, impact: 25 });
      score += 25;
    } else if (todayCheckin.sleepHours < 7) {
      factors.push({ factor: `${todayCheckin.sleepHours}h sleep (below 7h)`, impact: 10 });
      score += 10;
    }

    if (todayCheckin.energyLevel <= 3) {
      factors.push({ factor: `Energy ${todayCheckin.energyLevel}/10 (very low)`, impact: 20 });
      score += 20;
    } else if (todayCheckin.energyLevel <= 5) {
      factors.push({ factor: `Energy ${todayCheckin.energyLevel}/10 (below average)`, impact: 10 });
      score += 10;
    }

    if (todayCheckin.mood === "stressed") {
      factors.push({ factor: "Stressed mood", impact: 15 });
      score += 15;
    } else if (todayCheckin.mood === "tired") {
      factors.push({ factor: "Tired mood", impact: 12 });
      score += 12;
    }
  }

  // ── Factor 2: Recent failure streak ──
  const recentHabitLogs = recentLogs.filter((l) => l.habitId === habit.id);
  const recentFailures = recentHabitLogs.filter((l) => l.status === "failed").length;
  if (recentFailures >= 3) {
    factors.push({ factor: `Failed ${recentFailures}/7 days this week`, impact: 25 });
    score += 25;
  } else if (recentFailures >= 2) {
    factors.push({ factor: `Failed ${recentFailures} times this week`, impact: 15 });
    score += 15;
  }

  // ── Factor 3: Day-of-week historical performance ──
  const monthHabitLogs = monthLogs.filter((l) => l.habitId === habit.id);
  const sameDayLogs = monthHabitLogs.filter((l) => {
    const logDay = new Date(l.date).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
    return logDay === todayDow;
  });
  if (sameDayLogs.length >= 3) {
    const sameDayFailures = sameDayLogs.filter((l) => l.status === "failed").length;
    const sameDayFailRate = Math.round((sameDayFailures / sameDayLogs.length) * 100);
    if (sameDayFailRate >= 50) {
      factors.push({ factor: `Historically fails ${sameDayFailRate}% on ${todayDow}s`, impact: 20 });
      score += 20;
    } else if (sameDayFailRate >= 30) {
      factors.push({ factor: `${sameDayFailRate}% failure rate on ${todayDow}s`, impact: 10 });
      score += 10;
    }
  }

  // ── Factor 4: Overall failure rate ──
  if (monthHabitLogs.length >= 7) {
    const monthFailures = monthHabitLogs.filter((l) => l.status === "failed").length;
    const monthFailRate = Math.round((monthFailures / monthHabitLogs.length) * 100);
    if (monthFailRate >= 60) {
      factors.push({ factor: `${monthFailRate}% failure rate (30 days)`, impact: 15 });
      score += 15;
    }
  }

  score = Math.min(100, score);

  const level: HabitPrediction["riskLevel"] =
    score <= 25 ? "low" : score <= 50 ? "moderate" : score <= 75 ? "high" : "critical";

  let recommendation: string | null = null;
  if (score >= 50) {
    if (factors.some((f) => f.factor.includes("sleep"))) {
      recommendation = "Your sleep is affecting this habit. Consider a lighter version today.";
    } else if (factors.some((f) => f.factor.includes(todayDow))) {
      recommendation = `${todayDow}s are historically hard. Try doing this at a different time today.`;
    } else if (factors.some((f) => f.factor.includes("Failed"))) {
      recommendation = "You're on a losing streak. Focus on just showing up — even 2 minutes counts.";
    } else {
      recommendation = "High risk today. Set a specific time and remove friction.";
    }
  }

  return {
    habitId: habit.id,
    habitName: habit.name,
    habitIcon: habit.icon || "📌",
    riskScore: score,
    riskLevel: level,
    riskFactors: factors.sort((a, b) => b.impact - a.impact),
    recommendation,
  };
}

/** Pure batch predictor — scores and sorts all habits */
export function computeAllHabitRisks(params: {
  habits: PredictionHabitInput[];
  todayCheckin: PredictionCheckinInput | null;
  recentLogs: PredictionLogInput[];
  monthLogs: PredictionLogInput[];
  todayDow: string;
}): HabitPrediction[] {
  const predictions = params.habits.map((habit) =>
    scoreHabitRisk({
      habit,
      todayCheckin: params.todayCheckin,
      recentLogs: params.recentLogs,
      monthLogs: params.monthLogs,
      todayDow: params.todayDow,
    })
  );
  predictions.sort((a, b) => b.riskScore - a.riskScore);
  return predictions;
}

/**
 * Predict today's failure risk for each habit and persist atomically.
 */
export async function predictRisks(
  userId: string,
  timezone: string = "Asia/Kolkata"
): Promise<HabitPrediction[]> {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const todayStr = formatter.format(new Date());
    const [year, month, day] = todayStr.split("-").map(Number);
    const today = new Date(Date.UTC(year, month - 1, day));
    const todayDow = new Date().toLocaleDateString("en-US", {
      timeZone: timezone,
      weekday: "long",
    });

    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setUTCDate(today.getUTCDate() - 7);

    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setUTCDate(today.getUTCDate() - 30);

    const [habits, todayCheckin, recentLogs, monthLogs] = await Promise.all([
      prisma.habit.findMany({
        where: { userId, isArchived: false },
        select: { id: true, name: true, icon: true, habitType: true },
      }),
      prisma.dailyCheckin.findFirst({
        where: { userId, date: today },
      }),
      prisma.habitLog.findMany({
        where: { userId, date: { gte: sevenDaysAgo, lte: today } },
        select: { habitId: true, date: true, status: true },
      }),
      prisma.habitLog.findMany({
        where: { userId, date: { gte: thirtyDaysAgo } },
        select: { habitId: true, date: true, status: true },
      }),
    ]);

    const predictions = computeAllHabitRisks({
      habits,
      todayCheckin,
      recentLogs,
      monthLogs,
      todayDow,
    });

    await prisma.$transaction([
      prisma.prediction.deleteMany({ where: { userId, date: today } }),
      ...(predictions.length > 0
        ? [
            prisma.prediction.createMany({
              data: predictions.map((p) => ({
                userId,
                habitId: p.habitId,
                date: today,
                riskScore: p.riskScore,
                riskLevel: p.riskLevel,
                riskFactors: p.riskFactors,
                dataPoints: monthLogs.filter((l) => l.habitId === p.habitId).length,
              })),
            }),
          ]
        : []),
    ]);

    return predictions;
  } catch (err) {
    logError("prediction-engine", err);
    return [];
  }
}
