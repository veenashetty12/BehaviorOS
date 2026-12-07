import { NextResponse } from "next/server";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { analyzeFailures } from "@/lib/engines/failure-analysis";

// GET /api/analytics/failure-analysis — get failure patterns
// Computed on-demand (not cached) since it's lightweight
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const patterns = await analyzeFailures(userId);
    return NextResponse.json({ success: true, data: patterns });
  } catch (err) {
    logError("failure-analysis GET", err);
    return NextResponse.json({ error: "Failed to analyze failures" }, { status: 500 });
  }
}
