import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { isValidTimezone } from "@/lib/timezone";
import { invalidateCache } from "@/lib/cache";
import { getEffectivePlan } from "@/lib/plan";

const settingsSchema = z.object({
  timezone: z.string().min(1).max(100).refine(isValidTimezone, "Invalid IANA timezone").optional(),
  emailReports: z.boolean().optional(),
  dailyReminder: z.boolean().optional(),
});

// GET /api/settings — get user preferences
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { timezone: true, plan: true, proExpiresAt: true, trialEndsAt: true, emailReports: true, dailyReminder: true },
    });

    if (!user) {
      // User hasn't been synced via webhook yet — return defaults
      return NextResponse.json({
        success: true,
        data: { timezone: "Asia/Kolkata", plan: "free", emailReports: true, dailyReminder: false },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        timezone: user.timezone,
        plan: getEffectivePlan(user),
        emailReports: user.emailReports,
        dailyReminder: user.dailyReminder,
      },
    });
  } catch (err) {
    logError("settings GET", err);
    // Return safe Free defaults so the settings page renders smoothly even if DB reconnects
    return NextResponse.json({
      success: true,
      data: { timezone: "Asia/Kolkata", plan: "free", emailReports: true, dailyReminder: false },
    });
  }
}

// PUT /api/settings — update user preferences
export async function PUT(req: NextRequest) {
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
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  try {
    const user = await prisma.user.upsert({
      where: { id: userId },
      update: parsed.data,
      create: {
        id: userId,
        email: `${userId}@temp.behavioros.app`,
        ...parsed.data,
      },
      select: { timezone: true, plan: true, proExpiresAt: true, trialEndsAt: true, emailReports: true, dailyReminder: true },
    });

    await invalidateCache(`dashboard:${userId}`);

    return NextResponse.json({
      success: true,
      data: {
        timezone: user.timezone,
        plan: getEffectivePlan(user),
        emailReports: user.emailReports,
        dailyReminder: user.dailyReminder,
      },
    });
  } catch (err) {
    logError("settings PUT", err);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
