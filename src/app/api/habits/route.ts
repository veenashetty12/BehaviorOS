import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { hasProAccess } from "@/lib/plan";
import { invalidateCache } from "@/lib/cache";

const createHabitSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.enum(["health", "learning", "productivity", "mindfulness", "other"]),
  habitType: z.enum(["good", "bad"]),
  frequency: z.enum(["daily", "weekdays", "weekends", "custom"]).default("daily"),
  targetTime: z.enum(["morning", "afternoon", "evening", "night"]).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  icon: z.string().max(4).optional(),
});

// GET /api/habits — list active habits
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const habits = await prisma.habit.findMany({
      where: { userId, isArchived: false },
      orderBy: [{ habitType: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ success: true, data: habits });
  } catch (err) {
    logError("habits GET", err);
    return NextResponse.json({ error: "Failed to fetch habits" }, { status: 500 });
  }
}

// POST /api/habits — create habit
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
  const parsed = createHabitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }

  try {
    const habit = await prisma.$transaction(async (tx) => {
      // Ensure user exists in DB (upsert in case webhook was delayed)
      const user = await tx.user.upsert({
        where: { id: userId },
        update: {},
        create: { id: userId, email: `${userId}@temp.behavioros.app` },
        select: { plan: true, proExpiresAt: true, trialEndsAt: true },
      });

      const count = await tx.habit.count({ where: { userId, isArchived: false } });
      const isPro = hasProAccess(user);
      if (!isPro && count >= 5) {
        throw new Error("FREE_LIMIT");
      }
      if (count >= 50) {
        throw new Error("MAX_LIMIT");
      }

      return tx.habit.create({
        data: { userId, ...parsed.data },
      });
    });

    await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);
    return NextResponse.json({ success: true, data: habit }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "FREE_LIMIT") {
      return NextResponse.json(
        {
          error: "Free plan is limited to 5 habits. Upgrade to Pro for unlimited habits! ⚡",
          requiresUpgrade: true,
        },
        { status: 403 }
      );
    }
    if (err instanceof Error && err.message === "MAX_LIMIT") {
      return NextResponse.json({ error: "Maximum 50 active habits allowed" }, { status: 400 });
    }
    logError("habits POST", err);
    return NextResponse.json({ error: "Failed to create habit" }, { status: 500 });
  }
}
