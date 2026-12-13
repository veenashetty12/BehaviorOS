import { prisma } from "@/lib/db";
import { logError } from "@/lib/api-guard";

// ── Failure Analysis Engine v1 ──
// Finds patterns in WHY and WHEN users fail their habits
// Server-side only — results served as lightweight JSON to mobile

export interface FailurePattern {
  habitId: string;
  habitName: string;
  habitIcon: string;
  totalLogs: number;
  failureRate: number;
  // When do failures happen?
  peakFailureDay: string | null;       // "Monday", "Friday"
  peakFailureDayRate: number;          // 80% on Mondays
  // Why do failures happen?
  topReasons: { reason: string; count: number; percentage: number }[];
  // What biometrics predict failure?
  failureConditions: { condition: string; failRate: number; normalFailRate: number }[];
  // Recommendation
  recommendation: string;
}

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export interface FailureHabitInput {
  id: string;
  name: string;
  icon: string | null;
}

export interface FailureLogInput {
  habitId: string;
  date: Date | string;
  status: string;
  failureReason: string | null;
}

export interface FailureCheckinInput {
  date: Date | string;
  mood: string;
  energyLevel: number;
  sleepHours: number;
}

/** Pure failure-pattern analyzer — testable with plain objects and zero DB mocks */
export function analyzeHabitFailures(
  habits: FailureHabitInput[],
  habitLogs: FailureLogInput[],
  checkins: FailureCheckinInput[]
): FailurePattern[] {
  if (habitLogs.length < 7) return [];

    // Build date → checkin map for biometric lookups
    const checkinMap = new Map<string, { mood: string; energy: number; sleep: number }>();
    for (const c of checkins) {
      const dateStr = new Date(c.date).toISOString().split("T")[0];
      checkinMap.set(dateStr, { mood: c.mood, energy: c.energyLevel, sleep: c.sleepHours });
    }

    const results: FailurePattern[] = [];

    for (const habit of habits) {
      const logs = habitLogs.filter(l => l.habitId === habit.id);
      if (logs.length < 5) continue;

      const total = logs.length;
      const failures = logs.filter(l => l.status === "failed");
      const failureRate = Math.round((failures.length / total) * 100);

      // Skip habits with 0 failures
      if (failures.length === 0) {
        results.push({
          habitId: habit.id,
          habitName: habit.name,
          habitIcon: habit.icon || "📌",
          totalLogs: total,
          failureRate: 0,
          peakFailureDay: null,
          peakFailureDayRate: 0,
          topReasons: [],
          failureConditions: [],
          recommendation: `Perfect record on "${habit.name}" — keep it up!`,
        });
        continue;
      }

      // ── Peak failure day ──
      const dayFailures = new Array(7).fill(0);
      const dayTotals = new Array(7).fill(0);

      for (const log of logs) {
        const day = new Date(log.date).getUTCDay();
        dayTotals[day]++;
        if (log.status === "failed") dayFailures[day]++;
      }

      let peakDay = 0;
      let peakRate = 0;
      for (let i = 0; i < 7; i++) {
        if (dayTotals[i] >= 2) { // Need at least 2 data points per day
          const rate = Math.round((dayFailures[i] / dayTotals[i]) * 100);
          if (rate > peakRate) {
            peakRate = rate;
            peakDay = i;
          }
        }
      }

      // ── Top failure reasons ──
      const reasonCounts: Record<string, number> = {};
      for (const f of failures) {
        const reason = f.failureReason || "unspecified";
        reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
      }

      const topReasons = Object.entries(reasonCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([reason, count]) => ({
          reason,
          count,
          percentage: Math.round((count / failures.length) * 100),
        }));

      // ── Biometric failure conditions ──
      const failureConditions: { condition: string; failRate: number; normalFailRate: number }[] = [];

      // Check: low sleep → failure rate
      const lowSleepLogs = logs.filter(l => {
        const dateStr = new Date(l.date).toISOString().split("T")[0];
        const bio = checkinMap.get(dateStr);
        return bio && bio.sleep < 6;
      });
      const lowSleepFails = lowSleepLogs.filter(l => l.status === "failed");
      if (lowSleepLogs.length >= 3) {
        const lowSleepFailRate = Math.round((lowSleepFails.length / lowSleepLogs.length) * 100);
        if (lowSleepFailRate > failureRate + 10) { // Only show if meaningfully worse
          failureConditions.push({
            condition: "Sleep < 6 hours",
            failRate: lowSleepFailRate,
            normalFailRate: failureRate,
          });
        }
      }

      // Check: low energy → failure rate
      const lowEnergyLogs = logs.filter(l => {
        const dateStr = new Date(l.date).toISOString().split("T")[0];
        const bio = checkinMap.get(dateStr);
        return bio && bio.energy <= 3;
      });
      const lowEnergyFails = lowEnergyLogs.filter(l => l.status === "failed");
      if (lowEnergyLogs.length >= 3) {
        const lowEnergyFailRate = Math.round((lowEnergyFails.length / lowEnergyLogs.length) * 100);
        if (lowEnergyFailRate > failureRate + 10) {
          failureConditions.push({
            condition: "Energy ≤ 3/10",
            failRate: lowEnergyFailRate,
            normalFailRate: failureRate,
          });
        }
      }

      // Check: stressed/tired mood → failure rate
      const badMoodLogs = logs.filter(l => {
        const dateStr = new Date(l.date).toISOString().split("T")[0];
        const bio = checkinMap.get(dateStr);
        return bio && (bio.mood === "stressed" || bio.mood === "tired");
      });
      const badMoodFails = badMoodLogs.filter(l => l.status === "failed");
      if (badMoodLogs.length >= 3) {
        const badMoodFailRate = Math.round((badMoodFails.length / badMoodLogs.length) * 100);
        if (badMoodFailRate > failureRate + 10) {
          failureConditions.push({
            condition: "Stressed/tired mood",
            failRate: badMoodFailRate,
            normalFailRate: failureRate,
          });
        }
      }

      // ── Generate recommendation ──
      let recommendation = "";
      if (failureConditions.length > 0) {
        const worst = failureConditions.sort((a, b) => b.failRate - a.failRate)[0];
        recommendation = `"${habit.name}" fails ${worst.failRate}% when ${worst.condition.toLowerCase()} (vs ${worst.normalFailRate}% normally). `;
        if (worst.condition.includes("Sleep")) {
          recommendation += "Prioritize 7+ hours of sleep the night before.";
        } else if (worst.condition.includes("Energy")) {
          recommendation += "Try moving this habit to a time when your energy is higher.";
        } else {
          recommendation += "Consider a lighter version of this habit on stressed days.";
        }
      } else if (peakRate > 50 && peakRate > failureRate + 15) {
        recommendation = `You fail "${habit.name}" ${peakRate}% on ${dayNames[peakDay]}s. Consider scheduling it differently that day.`;
      } else if (topReasons.length > 0 && topReasons[0].reason !== "unspecified") {
        recommendation = `Top failure reason for "${habit.name}": "${topReasons[0].reason}" (${topReasons[0].percentage}%). Address this specific blocker.`;
      } else {
        recommendation = `"${habit.name}" has a ${failureRate}% failure rate. Try making the habit smaller or pairing it with an existing routine.`;
      }

      results.push({
        habitId: habit.id,
        habitName: habit.name,
        habitIcon: habit.icon || "📌",
        totalLogs: total,
        failureRate,
        peakFailureDay: peakRate > 0 ? dayNames[peakDay] : null,
        peakFailureDayRate: peakRate,
        topReasons,
        failureConditions,
        recommendation,
      });
    }

    // Sort: worst habits first
    results.sort((a, b) => b.failureRate - a.failureRate);
    return results;
}

/**
 * Analyze failure patterns for all habits of a user
 * Lightweight output — safe to serve to mobile
 */
export async function analyzeFailures(userId: string): Promise<FailurePattern[]> {
  try {
    const [habits, habitLogs, checkins] = await Promise.all([
      prisma.habit.findMany({
        where: { userId, isArchived: false },
        select: { id: true, name: true, icon: true },
      }),
      prisma.habitLog.findMany({
        where: { userId },
        select: { habitId: true, date: true, status: true, failureReason: true },
      }),
      prisma.dailyCheckin.findMany({
        where: { userId },
        select: { date: true, mood: true, energyLevel: true, sleepHours: true },
      }),
    ]);

    return analyzeHabitFailures(habits, habitLogs, checkins);
  } catch (err) {
    logError("failure-analysis-engine", err);
    return [];
  }
}
