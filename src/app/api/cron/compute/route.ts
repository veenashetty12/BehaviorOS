import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(req: Request) {
  // Verify cron secret
  const authHeader = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get all active users
    const users = await prisma.user.findMany({
      where: { deletedAt: null },
      select: { id: true, timezone: true },
      take: 500,
    });

    const results = await Promise.allSettled(
      users.map(async (user) => {
        const { computeCorrelations } = await import("@/lib/engines/correlation");
        const { predictRisks } = await import("@/lib/engines/prediction");
        await Promise.allSettled([
          computeCorrelations(user.id),
          predictRisks(user.id, user.timezone ?? "UTC"),
        ]);
        return user.id;
      })
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    return NextResponse.json({
      success: true,
      data: { processed: users.length, succeeded, failed },
    });
  } catch (error) {
    console.error("[cron/compute]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
