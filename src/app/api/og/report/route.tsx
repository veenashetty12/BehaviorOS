import { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { userId: authedUserId } = await auth();
    if (!authedUserId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const requestedUserId = req.nextUrl.searchParams.get("userId");
    const reportId = req.nextUrl.searchParams.get("reportId");

    if (requestedUserId && requestedUserId !== authedUserId) {
      return new Response("Forbidden", { status: 403 });
    }

    const userId = authedUserId;

    // Fetch user and their latest report
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });

    let reportData: {
      overallRate?: number;
      bestHabit?: { name: string; completionRate: number };
      currentStreak?: number;
      weekRange?: string;
    } = {};

    if (reportId) {
      const report = await prisma.weeklyReport.findFirst({
        where: { id: reportId, userId },
        select: { fullReportJson: true, createdAt: true },
      });
      if (report && report.fullReportJson) {
        reportData = report.fullReportJson as typeof reportData;
      }
    }

    const displayName = user?.name ?? "BehaviorOS User";
    const overallRate = reportData.overallRate ?? 0;
    const bestHabit = reportData.bestHabit?.name ?? "—";
    const streak = reportData.currentStreak ?? 0;
    const week = reportData.weekRange ?? "This Week";

    // Gradient stops
    const bg = "#0a0a0a";
    const accent = "#6366f1";
    const accentLight = "#818cf8";

    return new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "1200px",
            height: "630px",
            backgroundColor: bg,
            padding: "60px",
            fontFamily: "system-ui, sans-serif",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Background glow */}
          <div
            style={{
              position: "absolute",
              top: "-100px",
              left: "-100px",
              width: "400px",
              height: "400px",
              borderRadius: "50%",
              background: `radial-gradient(circle, ${accent}33 0%, transparent 70%)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-100px",
              right: "-100px",
              width: "500px",
              height: "500px",
              borderRadius: "50%",
              background: `radial-gradient(circle, #ec489933 0%, transparent 70%)`,
            }}
          />

          {/* Logo row */}
          <div style={{ display: "flex", alignItems: "center", marginBottom: "40px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                backgroundColor: accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "24px",
                marginRight: "16px",
              }}
            >
              🧠
            </div>
            <span style={{ color: "#ffffff", fontSize: "24px", fontWeight: "700", letterSpacing: "-0.5px" }}>
              BehaviorOS
            </span>
            <span style={{ color: "#6b7280", fontSize: "16px", marginLeft: "12px" }}>Weekly Report</span>
          </div>

          {/* Week label */}
          <div style={{ color: accentLight, fontSize: "16px", marginBottom: "16px", fontWeight: "500" }}>
            {week}
          </div>

          {/* User name */}
          <div style={{ color: "#ffffff", fontSize: "48px", fontWeight: "800", letterSpacing: "-1px", marginBottom: "48px" }}>
            {displayName}&apos;s Week
          </div>

          {/* Stats row */}
          <div style={{ display: "flex", gap: "32px" }}>
            {/* Completion */}
            <div
              style={{
                flex: 1,
                backgroundColor: "#1a1a2e",
                borderRadius: "20px",
                padding: "32px",
                border: "1px solid #2a2a4a",
              }}
            >
              <div style={{ color: "#9ca3af", fontSize: "14px", fontWeight: "500", marginBottom: "8px" }}>
                COMPLETION RATE
              </div>
              <div style={{ color: accent, fontSize: "56px", fontWeight: "800", lineHeight: "1" }}>
                {overallRate}%
              </div>
            </div>

            {/* Streak */}
            <div
              style={{
                flex: 1,
                backgroundColor: "#1a1a2e",
                borderRadius: "20px",
                padding: "32px",
                border: "1px solid #2a2a4a",
              }}
            >
              <div style={{ color: "#9ca3af", fontSize: "14px", fontWeight: "500", marginBottom: "8px" }}>
                CURRENT STREAK
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                <div style={{ color: "#f59e0b", fontSize: "56px", fontWeight: "800", lineHeight: "1" }}>
                  {streak}
                </div>
                <div style={{ color: "#6b7280", fontSize: "20px" }}>days</div>
              </div>
            </div>

            {/* Best habit */}
            <div
              style={{
                flex: 1,
                backgroundColor: "#1a1a2e",
                borderRadius: "20px",
                padding: "32px",
                border: "1px solid #2a2a4a",
              }}
            >
              <div style={{ color: "#9ca3af", fontSize: "14px", fontWeight: "500", marginBottom: "8px" }}>
                TOP HABIT
              </div>
              <div
                style={{ color: "#10b981", fontSize: "26px", fontWeight: "700", lineHeight: "1.3", wordBreak: "break-word" }}
              >
                {bestHabit}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              position: "absolute",
              bottom: "40px",
              left: "60px",
              right: "60px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ color: "#4b5563", fontSize: "14px" }}>behavioros.app</div>
            <div
              style={{
                backgroundColor: accent,
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: "600",
                padding: "8px 20px",
                borderRadius: "100px",
              }}
            >
              Track Your Habits →
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (err) {
    console.error("[og/report]", err);
    return new Response("Failed to generate image", { status: 500 });
  }
}
