import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 300;

const PAGE_SIZE = 50;
const CONCURRENCY_BATCH = 10;

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { computeCorrelations } = await import("@/lib/engines/correlation");
    const { predictRisks } = await import("@/lib/engines/prediction");

    let cursor: string | undefined;
    let processed = 0;
    let succeeded = 0;
    let failed = 0;

    while (true) {
      const users = await prisma.user.findMany({
        where: { deletedAt: null },
        select: { id: true, timezone: true },
        orderBy: { id: "asc" },
        take: PAGE_SIZE,
        ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      });

      if (users.length === 0) break;

      // Process users in controlled batches of 10 to avoid DB pool exhaustion
      for (let i = 0; i < users.length; i += CONCURRENCY_BATCH) {
        const batch = users.slice(i, i + CONCURRENCY_BATCH);
        const results = await Promise.allSettled(
          batch.map(async (user) => {
            await Promise.all([
              computeCorrelations(user.id),
              predictRisks(user.id, user.timezone ?? "UTC"),
            ]);
          })
        );

        for (const r of results) {
          processed++;
          if (r.status === "fulfilled") succeeded++;
          else failed++;
        }
      }

      if (users.length < PAGE_SIZE) break;
      cursor = users[users.length - 1].id;
    }

    console.log(`[cron/compute] processed=${processed} succeeded=${succeeded} failed=${failed}`);

    return NextResponse.json({
      success: true,
      data: { processed, succeeded, failed },
    });
  } catch (error) {
    console.error("[cron/compute]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
