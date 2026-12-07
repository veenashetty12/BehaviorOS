import { NextResponse } from "next/server";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { prisma } from "@/lib/db";

// GET /api/analytics/correlations — get stored correlations
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const correlations = await prisma.correlation.findMany({
      where: { userId },
      orderBy: { correlationValue: "desc" },
      select: {
        variableA: true,
        variableB: true,
        correlationValue: true,
        sampleSize: true,
        insight: true,
        strengthLabel: true,
        confidence: true,
      },
    });

    return NextResponse.json({ success: true, data: correlations });
  } catch (err) {
    logError("correlations GET", err);
    return NextResponse.json({ error: "Failed to load correlations" }, { status: 500 });
  }
}
