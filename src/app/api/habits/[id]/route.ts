import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { invalidateCache } from "@/lib/cache";

const updateHabitSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  category: z.enum(["health", "learning", "productivity", "mindfulness", "other"]).optional(),
  frequency: z.enum(["daily", "weekdays", "weekends", "custom"]).optional(),
  targetTime: z.enum(["morning", "afternoon", "evening", "night"]).optional().nullable(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  icon: z.string().max(4).optional(),
});

// PATCH /api/habits/[id] — update a habit
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;
  const { id } = await params;

  // Verify ownership
  const existing = await prisma.habit.findFirst({
    where: { id, userId, isArchived: false },
  });
  if (!existing) return NextResponse.json({ error: "Habit not found" }, { status: 404 });

  const body = await req.json();
  const parsed = updateHabitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }

  try {
    const updated = await prisma.habit.update({
      where: { id },
      data: parsed.data,
    });
    await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    logError("habit PATCH", err);
    return NextResponse.json({ error: "Failed to update habit" }, { status: 500 });
  }
}

// DELETE /api/habits/[id] — archive a habit (soft delete)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;
  const { id } = await params;

  // Verify ownership
  const existing = await prisma.habit.findFirst({
    where: { id, userId, isArchived: false },
  });
  if (!existing) return NextResponse.json({ error: "Habit not found" }, { status: 404 });

  try {
    await prisma.habit.update({
      where: { id },
      data: { isArchived: true },
    });
    await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);
    return NextResponse.json({ success: true });
  } catch (err) {
    logError("habit DELETE", err);
    return NextResponse.json({ error: "Failed to archive habit" }, { status: 500 });
  }
}
