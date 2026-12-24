import { prisma } from "@/lib/db";
import { after } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { getTodayForTimezone } from "@/lib/timezone";
import { invalidateCache } from "@/lib/cache";

const checkinSchema = z.object({
  mood: z.enum(["happy", "excited", "neutral", "tired", "stressed"]),
  energyLevel: z.number().int().min(1).max(10),
  sleepHours: z.number().min(0).max(24),
  note: z.string().max(500).optional(),
});

// GET /api/checkins/today — get today's check-in
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const userRecord = await prisma.user.findUnique({ where: { id: userId }, select: { timezone: true } });
    const today = getTodayForTimezone(userRecord?.timezone || "Asia/Kolkata");

    const checkin = await prisma.dailyCheckin.findFirst({
      where: { userId, date: today },
    });
    return NextResponse.json({ success: true, data: checkin });
  } catch (err) {
    logError("checkins GET", err);
    return NextResponse.json({ error: "Failed to fetch check-in" }, { status: 500 });
  }
}

// POST /api/checkins — submit or update today's check-in
export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = checkinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }

  const userRecord = await prisma.user.findUnique({ where: { id: userId }, select: { timezone: true } });
  const today = getTodayForTimezone(userRecord?.timezone || "Asia/Kolkata");

  // Ensure user exists
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId, email: `${userId}@temp.behavioros.app` },
  });

  try {
    const checkin = await prisma.dailyCheckin.upsert({
      where: { userId_date: { userId, date: today } },
      update: {
        mood: parsed.data.mood,
        energyLevel: parsed.data.energyLevel,
        sleepHours: parsed.data.sleepHours,
        note: parsed.data.note,
      },
      create: {
        userId,
        date: today,
        mood: parsed.data.mood,
        energyLevel: parsed.data.energyLevel,
        sleepHours: parsed.data.sleepHours,
        note: parsed.data.note,
      },
    });

    await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);

    // Trigger engine recomputation in background (non-blocking for mobile speed)
    const tz = userRecord?.timezone || "Asia/Kolkata";
    after(async () => {
      try {
        const { computeCorrelations } = await import("@/lib/engines/correlation");
        const { predictRisks } = await import("@/lib/engines/prediction");
        await Promise.allSettled([
          computeCorrelations(userId),
          predictRisks(userId, tz),
        ]);
      } catch (e) {
        console.error("[checkins] background compute error:", e);
      }
    });

    return NextResponse.json({ success: true, data: checkin }, { status: 201 });
  } catch (err) {
    logError("checkins POST", err);
    return NextResponse.json({ error: "Failed to save check-in" }, { status: 500 });
  }
}
