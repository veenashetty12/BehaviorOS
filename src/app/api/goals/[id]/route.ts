import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";

const updateGoalSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  description: z.string().max(500).optional().nullable(),
  targetDate: z.string().optional().nullable(),
  status: z.enum(["active", "completed", "abandoned"]).optional(),
  outcomeMetric: z.string().max(100).optional().nullable(),
  habitIds: z.array(z.string()).optional(),
});

// PATCH /api/goals/[id] — update goal
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;
  const { id } = await params;

  // Check goal ownership
  const existing = await prisma.goal.findFirst({
    where: { id, userId },
  });
  if (!existing) return NextResponse.json({ error: "Goal not found" }, { status: 404 });

  try {
    const body = await req.json();
    const parsed = updateGoalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
    }

    const { title, description, targetDate, status, outcomeMetric, habitIds } = parsed.data;

    // If updating linked habits, verify habit ownership
    if (habitIds) {
      const userHabits = await prisma.habit.findMany({
        where: { id: { in: habitIds }, userId },
        select: { id: true },
      });
      if (userHabits.length !== habitIds.length) {
        return NextResponse.json({ error: "One or more habits do not belong to user" }, { status: 400 });
      }

      // Delete existing relations and recreate
      await prisma.goalHabit.deleteMany({ where: { goalId: id } });
      await prisma.goalHabit.createMany({
        data: habitIds.map(hId => ({ goalId: id, habitId: hId })),
      });
    }

    const updated = await prisma.goal.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(targetDate !== undefined && { targetDate: targetDate ? new Date(targetDate) : null }),
        ...(status !== undefined && { status }),
        ...(outcomeMetric !== undefined && { outcomeMetric }),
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

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    logError("goal PATCH", err);
    return NextResponse.json({ error: "Failed to update goal" }, { status: 500 });
  }
}

// DELETE /api/goals/[id] — delete goal
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;
  const { id } = await params;

  // Check goal ownership
  const existing = await prisma.goal.findFirst({
    where: { id, userId },
  });
  if (!existing) return NextResponse.json({ error: "Goal not found" }, { status: 404 });

  try {
    await prisma.goal.delete({
      where: { id },
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    logError("goal DELETE", err);
    return NextResponse.json({ error: "Failed to delete goal" }, { status: 500 });
  }
}
