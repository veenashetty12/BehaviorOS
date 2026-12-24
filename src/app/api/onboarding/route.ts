import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { getTodayForTimezone } from "@/lib/timezone";
import { hasProAccess } from "@/lib/plan";
import { invalidateCache } from "@/lib/cache";

const onboardingSchema = z.object({
  habits: z.array(
    z.object({
      name: z.string().min(1).max(100),
      category: z.enum(["health", "learning", "productivity", "mindfulness", "other"]).default("health"),
      habitType: z.enum(["good", "bad"]).default("good"),
      frequency: z.enum(["daily", "weekdays", "weekends", "custom"]).default("daily"),
      color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#6366f1"),
      icon: z.string().max(4).default("📌"),
    })
  ).max(10).optional(),
  checkin: z.object({
    mood: z.enum(["happy", "excited", "neutral", "tired", "stressed"]),
    energyLevel: z.number().int().min(1).max(10),
    sleepHours: z.number().min(0).max(24),
  }).optional(),
  completed: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
    }

    const { habits, checkin, completed } = parsed.data;

    // Ensure user exists in our DB and enforce plan habit limits atomically
    const userRecord = await prisma.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { id: userId },
        update: { onboardingCompleted: completed },
        create: {
          id: userId,
          email: `${userId}@temp.behavioros.app`,
          onboardingCompleted: completed,
        },
      });

      if (habits && habits.length > 0) {
        const existingCount = await tx.habit.count({ where: { userId, isArchived: false } });
        const maxAllowed = hasProAccess(user) ? 50 : 5;
        if (existingCount + habits.length > maxAllowed) {
          throw new Error(`HABIT_LIMIT_EXCEEDED:${maxAllowed}`);
        }
        await tx.habit.createMany({
          data: habits.map((h) => ({
            userId,
            name: h.name,
            category: h.category,
            habitType: h.habitType,
            frequency: h.frequency,
            color: h.color,
            icon: h.icon,
          })),
        });
      }

      return user;
    });

    const tz = userRecord.timezone || "Asia/Kolkata";
    const today = getTodayForTimezone(tz);

    // 2. Submit initial baseline check-in if provided
    if (checkin) {
      await prisma.dailyCheckin.upsert({
        where: { userId_date: { userId, date: today } },
        update: {
          mood: checkin.mood,
          energyLevel: checkin.energyLevel,
          sleepHours: checkin.sleepHours,
        },
        create: {
          userId,
          date: today,
          mood: checkin.mood,
          energyLevel: checkin.energyLevel,
          sleepHours: checkin.sleepHours,
        },
      });
    }

    await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);

    return NextResponse.json({
      success: true,
      message: "Onboarding completed successfully",
    });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("HABIT_LIMIT_EXCEEDED:")) {
      const maxAllowed = err.message.split(":")[1];
      return NextResponse.json(
        { error: `Plan limit of ${maxAllowed} active habits exceeded`, requiresUpgrade: maxAllowed === "5" },
        { status: 403 }
      );
    }
    logError("onboarding", err);
    return NextResponse.json({ error: "Failed to complete onboarding" }, { status: 500 });
  }
}
