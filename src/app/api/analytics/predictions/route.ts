import { NextResponse } from "next/server";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { predictRisks } from "@/lib/engines/prediction";

// GET /api/analytics/predictions — get today's risk predictions
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { timezone: true },
    });

    // Compute fresh predictions (fast — no heavy ML)
    const predictions = await predictRisks(userId, user?.timezone || "Asia/Kolkata");
    return NextResponse.json({ success: true, data: predictions });
  } catch (err) {
    logError("predictions GET", err);
    return NextResponse.json({ error: "Failed to predict risks" }, { status: 500 });
  }
}
