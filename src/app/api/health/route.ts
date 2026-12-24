import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { publicRateLimit } from "@/lib/api-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/health — readiness & uptime probe for load balancers, Vercel, and rollback checks.
 */
export async function GET(req: NextRequest) {
  const limited = await publicRateLimit(req);
  if (limited) return limited;

  const startedAt = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      db: "connected",
      latencyMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        db: "unreachable",
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
