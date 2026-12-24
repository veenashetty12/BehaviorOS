import { NextRequest, NextResponse } from "next/server";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { validateOrigin } from "@/lib/csrf";
import { prisma } from "@/lib/db";
import { computeCorrelations } from "@/lib/engines/correlation";
import { analyzeFailures } from "@/lib/engines/failure-analysis";
import { predictRisks } from "@/lib/engines/prediction";

// POST /api/compute — trigger all engines to recompute
// Called after check-in or periodically. Lightweight response for mobile.
export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    // Get user timezone
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { timezone: true },
    });
    const tz = user?.timezone || "Asia/Kolkata";

    // Run all engines in parallel — all server-side
    const [correlations, failures, predictions] = await Promise.all([
      computeCorrelations(userId),
      analyzeFailures(userId),
      predictRisks(userId, tz),
    ]);

    // Return summary only (keep response < 1KB for mobile)
    return NextResponse.json({
      success: true,
      data: {
        correlationsFound: correlations.length,
        habitsAnalyzed: failures.length,
        predictionsGenerated: predictions.length,
      },
    });
  } catch (err) {
    logError("compute", err);
    return NextResponse.json({ error: "Engine computation failed" }, { status: 500 });
  }
}
