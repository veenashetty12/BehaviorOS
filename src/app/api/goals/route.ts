import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";

const createGoalSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(500).optional(),
  targetDate: z.string().optional().nullable(),
  outcomeMetric: z.string().max(100).optional().nullable(),
  habitIds: z.array(z.string()).optional(),
});

// GET /api/goals — list all goals for the user
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const goals = await prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        goalHabits: {
          include: {
            habit: {
              select: { id: true, name: true, icon: true, color: true, isArchived: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: goals });
  } catch (err) {
    logError("goals GET", err);
    return NextResponse.json({ error: "Failed to fetch goals" }, { status: 500 });
  }
}

// POST /api/goals — create a new goal
export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const body = await req.json();
    const parsed = createGoalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
    }

    const { title, description, targetDate, outcomeMetric, habitIds = [] } = parsed.data;

    // Verify all linked habits belong to the user
    if (habitIds.length > 0) {
      const userHabits = await prisma.habit.findMany({
        where: { id: { in: habitIds }, userId },
        select: { id: true },
      });
      if (userHabits.length !== habitIds.length) {
        return NextResponse.json({ error: "One or more habits do not belong to user" }, { status: 400 });
      }
    }

    const goal = await prisma.goal.create({
      data: {
        userId,
        title,
        description: description || null,
        targetDate: targetDate ? new Date(targetDate) : null,
        outcomeMetric: outcomeMetric || null,
        goalHabits: {
          create: habitIds.map((habitId) => ({
            habitId,
          })),
        },
      },
      include: {
        goalHabits: {
          include: {
            habit: {
              select: { id: true, name: true, icon: true, color: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: goal }, { status: 201 });
  } catch (err) {
    logError("goals POST", err);
    return NextResponse.json({ error: "Failed to create goal" }, { status: 500 });
  }
}
