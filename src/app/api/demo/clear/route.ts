import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { apiGuard, isGuardError } from "@/lib/api-guard";
import { validateOrigin } from "@/lib/csrf";
import { invalidateCache } from "@/lib/cache";

// POST /api/demo/clear — deletes all user tracking data to start fresh
export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    await prisma.$transaction([
      prisma.habitLog.deleteMany({ where: { userId } }),
      prisma.dailyCheckin.deleteMany({ where: { userId } }),
      prisma.prediction.deleteMany({ where: { userId } }),
      prisma.correlation.deleteMany({ where: { userId } }),
      prisma.goal.deleteMany({ where: { userId } }),
      prisma.habit.deleteMany({ where: { userId } }),
    ]);

    await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);

    return NextResponse.json({
      success: true,
      message: "Data cleared. You are back to a clean slate.",
    });
  } catch (err) {
    console.error("[demo clear API]", err instanceof Error ? err.message : "Unknown error");
    return NextResponse.json({ error: "Failed to clear data" }, { status: 500 });
  }
}
