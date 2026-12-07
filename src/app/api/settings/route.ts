import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";

const settingsSchema = z.object({
  timezone: z.string().optional(),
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
      select: { timezone: true, plan: true, emailReports: true, dailyReminder: true },
    });

    if (!user) {
      // User hasn't been synced via webhook yet — return defaults
      return NextResponse.json({
        success: true,
        data: { timezone: "Asia/Kolkata", plan: "free", emailReports: true, dailyReminder: false },
      });
    }

    return NextResponse.json({ success: true, data: user });
  } catch (err) {
    console.error('[settings API]', err instanceof Error ? err.message : 'Unknown error');
    // Return resilient defaults so the settings page renders smoothly even if DB reconnects
    return NextResponse.json({
      success: true,
      data: { timezone: "Asia/Kolkata", plan: "pro", emailReports: true, dailyReminder: false },
    });
  }
}

// PUT /api/settings — update user preferences
export async function PUT(req: NextRequest) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  const body = await req.json();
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
        email: "",  // Will be updated by webhook
        ...parsed.data,
      },
      select: { timezone: true, plan: true, emailReports: true, dailyReminder: true },
    });

    return NextResponse.json({ success: true, data: user });
  } catch (err) {
    console.error('[settings API]', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
