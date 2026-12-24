import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyCronSecret } from "@/lib/api-guard";
import { AI_COACHING_ENABLED, EMAIL_REPORTS_ENABLED } from "@/lib/plan";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: Request) {
  if (!verifyCronSecret(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const users = await prisma.user.findMany({
      where: { emailReports: true, deletedAt: null },
      select: { id: true, email: true, name: true, timezone: true },
      take: 200,
    });

    const results = await Promise.allSettled(
      users.map(async (user) => {
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const [checkins, habitLogs] = await Promise.all([
          prisma.dailyCheckin.findMany({
            where: { userId: user.id, date: { gte: weekAgo } },
          }),
          prisma.habitLog.findMany({
            where: { userId: user.id, date: { gte: weekAgo } },
          }),
        ]);

        if (checkins.length === 0 && habitLogs.length === 0) return;

        const avgSleep =
          checkins.length > 0
            ? checkins.reduce((sum, c) => sum + c.sleepHours, 0) / checkins.length
            : null;
        const avgEnergy =
          checkins.length > 0
            ? checkins.reduce((sum, c) => sum + c.energyLevel, 0) / checkins.length
            : null;
        const moodCounts: Record<string, number> = {};
        for (const c of checkins) {
          moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
        }
        const dominantMood =
          Object.entries(moodCounts).sort(([, a], [, b]) => b - a)[0]?.[0] ?? null;

        const completedCount = habitLogs.filter(
          (l) => l.status === "completed" || l.status === "avoided"
        ).length;
        const overallCompletion =
          habitLogs.length > 0 ? Math.round((completedCount / habitLogs.length) * 100) : 0;

        // Generate AI coaching only if explicitly enabled
        let coachingNarrative = "";
        if (AI_COACHING_ENABLED && process.env.OPENAI_API_KEY) {
          try {
            const { generateWeeklyCoachingReport } = await import("@/lib/ai");
            coachingNarrative = await generateWeeklyCoachingReport({
              userName: user.name ?? "Member",
              weekOf: weekAgo.toISOString().split("T")[0],
              overallCompletion,
              avgSleep,
              avgEnergy,
              dominantMood,
              bestHabit: null,
              worstHabit: null,
              correlations: [],
              failurePatterns: [],
            });
          } catch (e) {
            console.error("[cron/weekly-report] AI error:", e);
          }
        }

        // Send email only if explicitly enabled
        if (EMAIL_REPORTS_ENABLED && process.env.RESEND_API_KEY && user.email) {
          try {
            const { sendWeeklyReport } = await import("@/lib/email");
            await sendWeeklyReport(user.email, {
              userName: user.name ?? "Member",
              coachingNarrative,
              weekOf: weekAgo.toISOString().split("T")[0],
              overallCompletion,
            });
          } catch (e) {
            console.error("[cron/weekly-report] email error:", e);
          }
        }
      })
    );

    const succeeded = results.filter((r) => r.status === "fulfilled").length;
    return NextResponse.json({ success: true, data: { processed: users.length, succeeded } });
  } catch (error) {
    console.error("[cron/weekly-report]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
