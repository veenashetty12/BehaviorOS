import { prisma } from "@/lib/db";
import { logError } from "@/lib/api-guard";

// ── Correlation Engine v2 ──
// Finds which variables (sleep, energy, mood) correlate with habit completion
// Uses Pearson correlation coefficient + Student-t two-tailed p-value filtering (p < 0.05)
//
// Outputs stored in `correlations` table for instant API reads

export const MIN_PAIRED_DAYS = 14;

export interface CorrelationResult {
  variableA: string;
  variableB: string;
  correlationValue: number;
  sampleSize: number;
  insight: string;
  strengthLabel: "weak" | "moderate" | "strong";
  confidence: number; // 1 - pValue (0.0 to 1.0)
}

/**
 * Pearson correlation coefficient between two number arrays.
 * Returns a value between -1 and 1 (0 if insufficient data or zero variance).
 */
export function pearson(x: number[], y: number[]): number {
  const n = x.length;
  if (n !== y.length || n < 5) return 0;

  let sumX = 0,
    sumY = 0,
    sumXY = 0,
    sumX2 = 0,
    sumY2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += x[i];
    sumY += y[i];
    sumXY += x[i] * y[i];
    sumX2 += x[i] * x[i];
    sumY2 += y[i] * y[i];
  }

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (denominator === 0) return 0;
  return numerator / denominator;
}

export function getStrength(r: number): "weak" | "moderate" | "strong" {
  const abs = Math.abs(r);
  if (abs >= 0.6) return "strong";
  if (abs >= 0.3) return "moderate";
  return "weak";
}

/**
 * Two-tailed p-value for Pearson correlation r with sample size n
 * using Student's t = r * sqrt((n - 2) / (1 - r^2)) with df = n - 2.
 */
export function computePValue(r: number, n: number): number {
  if (n < 3) return 1;
  const absR = Math.min(1, Math.abs(r));
  if (absR >= 0.999999) return 0;
  if (absR === 0) return 1;

  const df = n - 2;
  const t = absR * Math.sqrt(df / (1 - absR * absR));

  // Normal approximation for large df; exact regularized incomplete beta for small/medium df
  const x = df / (df + t * t);
  return Math.min(1, Math.max(0, regularizedIncompleteBeta(df / 2, 0.5, x)));
}

/**
 * Returns true if n >= MIN_PAIRED_DAYS and two-tailed p < 0.05.
 */
export function isStatisticallySignificant(r: number, n: number, alpha = 0.05): boolean {
  if (n < MIN_PAIRED_DAYS) return false;
  return computePValue(r, n) < alpha;
}

export function generateInsight(varA: string, varB: string, r: number, samples: number): string {
  const strength = getStrength(r);
  const rFormatted = r.toFixed(2);

  const labels: Record<string, string> = {
    sleep: "sleep",
    energy: "energy",
    mood_score: "mood",
  };
  const varALabel = labels[varA] || varA;

  if (varB.startsWith("habit:")) {
    const habitName = varB.replace("habit:", "");
    const freq = r >= 0 ? "more often" : "less often";
    return `On days with higher ${varALabel}, you complete "${habitName}" ${freq} (r = ${rFormatted}, ${samples} days).`;
  }

  const varBLabel = labels[varB] || varB;
  const direction = r >= 0 ? "higher" : "lower";
  return `Days with higher ${varALabel} tend to have ${direction} ${varBLabel} (r = ${rFormatted}, ${samples} days, ${strength}).`;
}

/**
 * Compute all statistically significant correlations (n >= 14, p < 0.05) for a user.
 */
export async function computeCorrelations(userId: string): Promise<CorrelationResult[]> {
  try {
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

    if (checkins.length < MIN_PAIRED_DAYS) return [];

    const dateMap = new Map<string, { sleep: number; energy: number; moodScore: number }>();
    const moodScores: Record<string, number> = {
      excited: 5,
      happy: 4,
      neutral: 3,
      tired: 2,
      stressed: 1,
    };

    for (const c of checkins) {
      const dateStr = new Date(c.date).toISOString().split("T")[0];
      dateMap.set(dateStr, {
        sleep: c.sleepHours,
        energy: c.energyLevel,
        moodScore: moodScores[c.mood] || 3,
      });
    }

    // Per-habit daily completion map (1 = completed/avoided, 0 = failed/skipped; days with no log are omitted)
    const habitDateMap = new Map<string, Map<string, number>>();
    for (const h of habits) {
      habitDateMap.set(h.id, new Map());
    }
    for (const log of habitLogs) {
      const dateStr = new Date(log.date).toISOString().split("T")[0];
      const hMap = habitDateMap.get(log.habitId);
      if (hMap) {
        hMap.set(dateStr, log.status === "completed" || log.status === "avoided" ? 1 : 0);
      }
    }

    const results: CorrelationResult[] = [];
    const variables = ["sleep", "energy", "mood_score"] as const;

    for (const habit of habits) {
      const hMap = habitDateMap.get(habit.id);
      if (!hMap) continue;

      for (const variable of variables) {
        const xVals: number[] = [];
        const yVals: number[] = [];

        // Only use dates where both biometric check-in AND habit log exist
        for (const [dateStr, bio] of dateMap) {
          const habitVal = hMap.get(dateStr);
          if (habitVal === undefined) continue;

          xVals.push(
            variable === "sleep"
              ? bio.sleep
              : variable === "energy"
              ? bio.energy
              : bio.moodScore
          );
          yVals.push(habitVal);
        }

        if (xVals.length < MIN_PAIRED_DAYS) continue;

        const r = pearson(xVals, yVals);
        if (!isStatisticallySignificant(r, xVals.length)) continue;

        const pVal = computePValue(r, xVals.length);
        const strength = getStrength(r);

        results.push({
          variableA: variable,
          variableB: `habit:${habit.name}`,
          correlationValue: Math.round(r * 1000) / 1000,
          sampleSize: xVals.length,
          insight: generateInsight(variable, `habit:${habit.name}`, r, xVals.length),
          strengthLabel: strength,
          confidence: Math.round((1 - pVal) * 1000) / 1000,
        });
      }
    }

    // Correlate biometric variables with each other
    const allDates = Array.from(dateMap.keys());
    if (allDates.length >= MIN_PAIRED_DAYS) {
      const sleepVals = allDates.map((d) => dateMap.get(d)!.sleep);
      const energyVals = allDates.map((d) => dateMap.get(d)!.energy);
      const moodVals = allDates.map((d) => dateMap.get(d)!.moodScore);

      const pairs: [string, number[], string, number[]][] = [
        ["sleep", sleepVals, "energy", energyVals],
        ["sleep", sleepVals, "mood_score", moodVals],
        ["energy", energyVals, "mood_score", moodVals],
      ];

      for (const [aName, aVals, bName, bVals] of pairs) {
        const r = pearson(aVals, bVals);
        if (!isStatisticallySignificant(r, allDates.length)) continue;

        const pVal = computePValue(r, allDates.length);
        const strength = getStrength(r);

        results.push({
          variableA: aName,
          variableB: bName,
          correlationValue: Math.round(r * 1000) / 1000,
          sampleSize: allDates.length,
          insight: generateInsight(aName, bName, r, allDates.length),
          strengthLabel: strength,
          confidence: Math.round((1 - pVal) * 1000) / 1000,
        });
      }
    }

    results.sort((a, b) => Math.abs(b.correlationValue) - Math.abs(a.correlationValue));

    // Atomically replace correlations in a single transaction
    await prisma.$transaction([
      prisma.correlation.deleteMany({ where: { userId } }),
      ...(results.length > 0
        ? [
            prisma.correlation.createMany({
              data: results.map((r) => ({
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
            }),
          ]
        : []),
    ]);

    return results;
  } catch (err) {
    logError("correlation-engine", err);
    return [];
  }
}

// ── Numerical helpers for Student-t two-tailed p-value ──

function logGamma(z: number): number {
  const g = 7;
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  const zm1 = z - 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) x += p[i] / (zm1 + i);
  const t = zm1 + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (zm1 + 0.5) * Math.log(t) - t + Math.log(x);
}

function betacf(a: number, b: number, x: number): number {
  const MAXIT = 100;
  const EPS = 3e-7;
  const FPMIN = 1e-30;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

function regularizedIncompleteBeta(a: number, b: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(
    logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x)
  );
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}
