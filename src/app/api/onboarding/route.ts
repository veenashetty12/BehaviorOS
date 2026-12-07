import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { getTodayForTimezone } from "@/lib/timezone";

const onboardingSchema = z.object({
  habits: z.array(
    z.object({
      name: z.string().min(1).max(100),
      category: z.string().default("health"),
      habitType: z.enum(["good", "bad"]).default("good"),
      frequency: z.string().default("daily"),
      color: z.string().default("#6366f1"),
      icon: z.string().default("📌"),
    })
  ).optional(),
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
    const body = await req.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
    }

    const { habits, checkin, completed } = parsed.data;

    // Ensure user exists in our DB
    const userRecord = await prisma.user.upsert({
      where: { id: userId },
      update: { onboardingCompleted: completed },
      create: {
        id: userId,
        email: `${userId}@temp.behavioros.app`,
        onboardingCompleted: completed,
      },
    });

    const tz = userRecord.timezone || "Asia/Kolkata";
    const today = getTodayForTimezone(tz);

    // 1. Create selected initial habits
    if (habits && habits.length > 0) {
      for (const h of habits) {
        await prisma.habit.create({
          data: {
            userId,
            name: h.name,
            category: h.category,
            habitType: h.habitType,
            frequency: h.frequency,
            color: h.color,
            icon: h.icon,
          },
        });
      }
    }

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

    return NextResponse.json({
      success: true,
      message: "Onboarding completed successfully",
    });
  } catch (err) {
    logError("onboarding", err);
    return NextResponse.json({ error: "Failed to complete onboarding" }, { status: 500 });
  }
}
