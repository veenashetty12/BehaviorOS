import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { apiGuard, isGuardError } from "@/lib/api-guard";
import { validateOrigin } from "@/lib/csrf";
import { invalidateCache } from "@/lib/cache";
import { computeCorrelations } from "@/lib/engines/correlation";
import { analyzeFailures } from "@/lib/engines/failure-analysis";
import { predictRisks } from "@/lib/engines/prediction";

// POST /api/demo/seed — seeds 14 days of realistic behavioral & biometric data
// so the user can immediately experience the Pearson Correlation Engine,
// Failure Root Cause Analysis, and Risk Gauge.
export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    // 1. Ensure user record exists (never escalate plan via demo seed)
    const user = await prisma.user.upsert({
      where: { id: userId },
      update: { onboardingCompleted: true },
      create: {
        id: userId,
        email: `${userId}@temp.behavioros.app`,
        name: "Member",
        timezone: "Asia/Kolkata",
        plan: "free",
        onboardingCompleted: true,
      },
    });

    const tz = user.timezone || "Asia/Kolkata";

    // 2. Clean previous records for a deterministic fresh demo
    await prisma.$transaction([
      prisma.habitLog.deleteMany({ where: { userId } }),
      prisma.dailyCheckin.deleteMany({ where: { userId } }),
      prisma.prediction.deleteMany({ where: { userId } }),
      prisma.correlation.deleteMany({ where: { userId } }),
      prisma.habit.deleteMany({ where: { userId } }),
    ]);

    // 3. Create 4 high-value habits tailored for developers & learners
    const habitsData = [
      {
        name: "Morning 5km Run",
        category: "health",
        habitType: "good",
        frequency: "daily",
        targetTime: "morning",
        color: "#10b981", // Emerald
        icon: "🏃",
      },
      {
        name: "DSA & Problem Solving",
        category: "learning",
        habitType: "good",
        frequency: "daily",
        targetTime: "morning",
        color: "#6366f1", // Indigo
        icon: "💻",
      },
      {
        name: "Tech Book / System Design",
        category: "productivity",
        habitType: "good",
        frequency: "daily",
        targetTime: "evening",
        color: "#f59e0b", // Amber
        icon: "📖",
      },
      {
        name: "No Late-Night Doomscrolling",
        category: "mindfulness",
        habitType: "bad", // Avoidance habit
        frequency: "daily",
        targetTime: "night",
        color: "#ef4444", // Rose
        icon: "📵",
      },
    ];

    const habits = await Promise.all(
      habitsData.map((h) =>
        prisma.habit.create({
          data: { ...h, userId },
        })
      )
    );

    const [runHabit, dsaHabit, bookHabit, doomHabit] = habits;

    // 4. Generate 14 days of realistic check-ins & habit logs
    // Engineered pattern:
    // When sleep < 6h: Run drops significantly (strong Pearson r correlation),
    // and Doomscrolling is failed (avoidance failed).
    // When sleep >= 7.5h: Run and DSA succeed with 90%+ probability.
    const now = new Date();
    const daysToSeed = 14;

    const checkinsToCreate = [];
    const logsToCreate = [];

    for (let i = daysToSeed - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      d.setHours(0, 0, 0, 0);

      const dayOfWeek = d.getDay(); // 0 is Sun, 1 is Mon, 5 is Fri, 6 is Sat
      const isLateNightDay = dayOfWeek === 3 || dayOfWeek === 5 || i === 0; // Wed, Fri, or today

      const sleepHours = isLateNightDay ? 5.2 : 7.8;
      const energyLevel = isLateNightDay ? 3 : 8;
      const mood = isLateNightDay ? "tired" : "happy";

      checkinsToCreate.push({
        userId,
        date: d,
        sleepHours,
        energyLevel,
        mood,
        note: isLateNightDay ? "Slept late due to project sprint" : "Woke up feeling refreshed",
      });

      // ── Habit: Morning 5km Run ──
      if (isLateNightDay) {
        logsToCreate.push({
          habitId: runHabit.id,
          userId,
          date: d,
          status: "failed",
          failureReason: "low_energy",
          note: "Too tired after only 5 hours of sleep",
        });
      } else {
        logsToCreate.push({
          habitId: runHabit.id,
          userId,
          date: d,
          status: "completed",
          failureReason: null,
          note: "Completed full 5k route with high energy",
        });
      }

      // ── Habit: DSA & Problem Solving ──
      const dsaDone = !isLateNightDay || dayOfWeek === 6;
      logsToCreate.push({
        habitId: dsaHabit.id,
        userId,
        date: d,
        status: dsaDone ? "completed" : "skipped",
        failureReason: dsaDone ? null : "busy",
        note: dsaDone ? "Solved 2 LeetCode Mediums" : "Work sprint overflow",
      });

      // ── Habit: Tech Book / System Design ──
      const bookDone = dayOfWeek !== 0; // Done 6 days out of 7
      logsToCreate.push({
        habitId: bookHabit.id,
        userId,
        date: d,
        status: bookDone ? "completed" : "failed",
        failureReason: bookDone ? null : "forgot",
        note: bookDone ? "Read 25 pages of DDIA" : "Sunday off",
      });

      // ── Habit: No Late-Night Doomscrolling (Avoidance) ──
      if (isLateNightDay) {
        // Failed avoidance (did scroll)
        logsToCreate.push({
          habitId: doomHabit.id,
          userId,
          date: d,
          status: "failed",
          failureReason: "stress",
          note: "Browsed social feeds past 1 AM",
        });
      } else {
        // Avoided successfully!
        logsToCreate.push({
          habitId: doomHabit.id,
          userId,
          date: d,
          status: "avoided",
          failureReason: null,
          note: "Phone kept outside bedroom",
        });
      }
    }

    // Batch insert checkins and habit logs
    for (const c of checkinsToCreate) {
      await prisma.dailyCheckin.create({ data: c });
    }
    for (const l of logsToCreate) {
      await prisma.habitLog.create({ data: l });
    }

    // 5. Run the 3 analytical engines in parallel & invalidate analytics cache
    const [correlations, failures, predictions] = await Promise.all([
      computeCorrelations(userId),
      analyzeFailures(userId),
      predictRisks(userId, tz),
    ]);
    await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);

    return NextResponse.json({
      success: true,
      message: "Sample intelligence data seeded successfully!",
      data: {
        habitsCount: habits.length,
        checkinsCount: checkinsToCreate.length,
        correlationsFound: correlations.length,
        failuresAnalyzed: failures.length,
        predictionsGenerated: predictions.length,
      },
    });
  } catch (err) {
    console.error("[demo seed API]", err instanceof Error ? err.message : "Unknown error");
    return NextResponse.json({ error: "Failed to seed demo data" }, { status: 500 });
  }
}
