import { prisma } from "@/lib/db";
import { logError } from "@/lib/api-guard";

// ── Correlation Engine v1 ──
// Finds which variables (sleep, energy, mood) predict habit success/failure
// Uses Pearson correlation coefficient — runs server-side to keep mobile fast
//
// Outputs stored in `correlations` table for instant API reads

interface CorrelationResult {
  variableA: string;
  variableB: string;
  correlationValue: number;
  sampleSize: number;
  insight: string;
  strengthLabel: "weak" | "moderate" | "strong";
  confidence: number;
}

/**
 * Pearson correlation coefficient between two number arrays
 * Returns value between -1 and 1
 * Runs in O(n) — safe for mobile-triggered server compute
 */
function pearson(x: number[], y: number[]): number {
  const n = x.length;
  if (n < 5) return 0; // Need at least 5 data points

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += x[i];
    sumY += y[i];
    sumXY += x[i] * y[i];
    sumX2 += x[i] * x[i];
    sumY2 += y[i] * y[i];
  }

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt(
    (n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY)
  );

  if (denominator === 0) return 0;
  return numerator / denominator;
}

function getStrength(r: number): "weak" | "moderate" | "strong" {
  const abs = Math.abs(r);
  if (abs >= 0.6) return "strong";
  if (abs >= 0.3) return "moderate";
  return "weak";
}

function generateInsight(varA: string, varB: string, r: number, samples: number): string {
  const direction = r > 0 ? "increases" : "decreases";
  const strength = getStrength(r);
  const pct = Math.round(Math.abs(r) * 100);

  const labels: Record<string, string> = {
    sleep: "sleep hours",
    energy: "energy level",
    mood_score: "mood score",
  };

  const varALabel = labels[varA] || varA;

  if (varB.startsWith("habit:")) {
    const habitName = varB.replace("habit:", "");
    if (strength === "strong") {
      return `When ${varALabel} ${direction}, "${habitName}" success rate changes by ${pct}%. This is a strong pattern (${samples} days).`;
    } else if (strength === "moderate") {
      return `${varALabel} has a moderate effect on "${habitName}" — ${pct}% correlation over ${samples} days.`;
    }
    return `Weak link between ${varALabel} and "${habitName}" (${pct}%, ${samples} days).`;
  }

  return `${varALabel} and ${varB} have a ${strength} correlation (${pct}%, ${samples} days).`;
}

/**
 * Compute all correlations for a user
 * Called from /api/compute/correlations or on-demand
 * Server-side only — never runs on client
 */
export async function computeCorrelations(userId: string): Promise<CorrelationResult[]> {
  try {
    // Fetch all check-ins and habit logs
    const [checkins, habits, habitLogs] = await Promise.all([
      prisma.dailyCheckin.findMany({
        where: { userId },
        orderBy: { date: "asc" },
        select: { date: true, mood: true, energyLevel: true, sleepHours: true },
      }),
      prisma.habit.findMany({
        where: { userId, isArchived: false },
        select: { id: true, name: true },
      }),
      prisma.habitLog.findMany({
        where: { userId },
        select: { habitId: true, date: true, status: true },
      }),
    ]);

    if (checkins.length < 7) return []; // Need minimum 7 days

    // Build date-indexed biometric data
    const dateMap = new Map<string, { sleep: number; energy: number; moodScore: number }>();
    const moodScores: Record<string, number> = {
      excited: 5, happy: 4, neutral: 3, tired: 2, stressed: 1,
    };

    for (const c of checkins) {
      const dateStr = new Date(c.date).toISOString().split("T")[0];
      dateMap.set(dateStr, {
        sleep: c.sleepHours,
        energy: c.energyLevel,
        moodScore: moodScores[c.mood] || 3,
      });
    }

    // Build per-habit daily completion map (1 = done, 0 = failed/missed)
    const habitDateMap = new Map<string, Map<string, number>>();
    for (const h of habits) {
      habitDateMap.set(h.id, new Map());
    }
    for (const log of habitLogs) {
      const dateStr = new Date(log.date).toISOString().split("T")[0];
      const hMap = habitDateMap.get(log.habitId);
      if (hMap) {
        hMap.set(dateStr, (log.status === "completed" || log.status === "avoided") ? 1 : 0);
      }
    }

    const results: CorrelationResult[] = [];
    const variables = ["sleep", "energy", "mood_score"] as const;

    // Correlate each biometric variable with each habit
    for (const habit of habits) {
      const hMap = habitDateMap.get(habit.id);
      if (!hMap) continue;

      for (const variable of variables) {
        const xVals: number[] = [];
        const yVals: number[] = [];

        // Only use dates where both biometric AND habit data exist
        for (const [dateStr, bio] of dateMap) {
          const habitVal = hMap.get(dateStr);
          if (habitVal === undefined) continue;

          xVals.push(
            variable === "sleep" ? bio.sleep :
            variable === "energy" ? bio.energy :
            bio.moodScore
          );
          yVals.push(habitVal);
        }

        if (xVals.length < 5) continue; // Not enough paired data

        const r = pearson(xVals, yVals);
        const strength = getStrength(r);

        // Only store meaningful correlations (not weak noise)
        if (strength !== "weak") {
          results.push({
            variableA: variable,
            variableB: `habit:${habit.name}`,
            correlationValue: Math.round(r * 1000) / 1000,
            sampleSize: xVals.length,
            insight: generateInsight(variable, `habit:${habit.name}`, r, xVals.length),
            strengthLabel: strength,
            confidence: Math.min(100, Math.round((xVals.length / 30) * 100)),
          });
        }
      }
    }

    // Also correlate biometric variables with each other
    const allDates = Array.from(dateMap.keys());
    if (allDates.length >= 7) {
      const sleepVals = allDates.map(d => dateMap.get(d)!.sleep);
      const energyVals = allDates.map(d => dateMap.get(d)!.energy);
      const moodVals = allDates.map(d => dateMap.get(d)!.moodScore);

      const pairs: [string, number[], string, number[]][] = [
        ["sleep", sleepVals, "energy", energyVals],
        ["sleep", sleepVals, "mood_score", moodVals],
        ["energy", energyVals, "mood_score", moodVals],
      ];

      for (const [aName, aVals, bName, bVals] of pairs) {
        const r = pearson(aVals, bVals);
        const strength = getStrength(r);
        if (strength !== "weak") {
          results.push({
            variableA: aName,
            variableB: bName,
            correlationValue: Math.round(r * 1000) / 1000,
            sampleSize: allDates.length,
            insight: generateInsight(aName, bName, r, allDates.length),
            strengthLabel: strength,
            confidence: Math.min(100, Math.round((allDates.length / 30) * 100)),
          });
        }
      }
    }

    // Sort by absolute correlation strength (strongest first)
    results.sort((a, b) => Math.abs(b.correlationValue) - Math.abs(a.correlationValue));

    // Store results in DB (replace old ones)
    await prisma.correlation.deleteMany({ where: { userId } });

    if (results.length > 0) {
      await prisma.correlation.createMany({
        data: results.map(r => ({
          userId,
          variableA: r.variableA,
          variableB: r.variableB,
          variableBName: r.variableB,
          correlationValue: r.correlationValue,
          sampleSize: r.sampleSize,
          insight: r.insight,
          strengthLabel: r.strengthLabel,
          confidence: r.confidence,
        })),
      });
    }

    return results;
  } catch (err) {
    logError("correlation-engine", err);
    return [];
  }
}
