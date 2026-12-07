import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";

// POST /api/account/export — download all user data (GDPR requirement)
export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const [user, habits, habitLogs, checkins, goals, correlations, predictions] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, name: true, timezone: true, plan: true, createdAt: true },
      }),
      prisma.habit.findMany({
        where: { userId },
        select: { id: true, name: true, category: true, habitType: true, frequency: true, targetTime: true, color: true, isArchived: true, createdAt: true },
      }),
      prisma.habitLog.findMany({
        where: { userId },
        select: { habitId: true, date: true, status: true, failureReason: true, note: true, createdAt: true },
      }),
      prisma.dailyCheckin.findMany({
        where: { userId },
        select: { date: true, mood: true, energyLevel: true, sleepHours: true, note: true, createdAt: true },
      }),
      prisma.goal.findMany({
        where: { userId },
        include: { goalHabits: { select: { habitId: true } } },
      }),
      prisma.correlation.findMany({
        where: { userId },
        select: { variableA: true, variableB: true, correlationValue: true, sampleSize: true, insight: true, strengthLabel: true, computedAt: true },
      }),
      prisma.prediction.findMany({
        where: { userId },
        select: { habitId: true, date: true, riskScore: true, riskLevel: true, riskFactors: true, computedAt: true },
      }),
    ]);

    const exportBundle = {
      exportedAt: new Date().toISOString(),
      user,
      habits,
      habitLogs,
      checkins,
      goals,
      correlations,
      predictions,
    };

    return new NextResponse(JSON.stringify(exportBundle, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="behavioros-export-${new Date().toISOString().split("T")[0]}.json"`,
      },
    });
  } catch (err) {
    logError("account/export POST", err);
    return NextResponse.json({ error: "Failed to export data" }, { status: 500 });
  }
}
