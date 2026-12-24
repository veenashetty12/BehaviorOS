import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { getTodayForTimezone } from "@/lib/timezone";
import { invalidateCache } from "@/lib/cache";

const logSchema = z.object({
  status: z.enum(["completed", "skipped", "failed", "avoided", "pending"]),
  failureReason: z.string().optional(),
  note: z.string().max(500).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
}).refine(
  data => data.status !== "failed" || !!data.failureReason,
  { message: "failureReason is required when status is failed", path: ["failureReason"] }
);

// POST /api/habits/[id]/log — log status for today or backfill past date
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  const { id: habitId } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = logSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }

  // Verify habit and fetch user timezone in parallel to minimize latency
  const [habit, userRecord] = await Promise.all([
    prisma.habit.findFirst({
      where: { id: habitId, userId, isArchived: false },
      select: { id: true },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { timezone: true },
    }),
  ]);

  if (!habit) return NextResponse.json({ error: "Habit not found" }, { status: 404 });

  // Calculate target date (defaults to today in user timezone)
  const todayDate = getTodayForTimezone(userRecord?.timezone || "Asia/Kolkata");
  let targetDate = todayDate;
  if (parsed.data.date) {
    const [y, m, d] = parsed.data.date.split("-").map(Number);
    targetDate = new Date(Date.UTC(y, m - 1, d));

    const maxPastDate = new Date(todayDate);
    maxPastDate.setUTCDate(maxPastDate.getUTCDate() - 90);

    if (targetDate > todayDate) {
      return NextResponse.json({ error: "Cannot log habits for future dates" }, { status: 400 });
    }
    if (targetDate < maxPastDate) {
      return NextResponse.json({ error: "Cannot backfill logs older than 90 days" }, { status: 400 });
    }
  }

  try {
    // If pending, treat as undo/remove log
    if (parsed.data.status === "pending") {
      await prisma.habitLog.deleteMany({
        where: { habitId, userId, date: targetDate },
      });
      await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);
      return NextResponse.json({ success: true, data: null });
    }

    const isDone = parsed.data.status === "completed" || parsed.data.status === "avoided";
    const log = await prisma.habitLog.upsert({
      where: { habitId_date: { habitId, date: targetDate } },
      update: {
        status: parsed.data.status,
        failureReason: parsed.data.failureReason || null,
        note: parsed.data.note || null,
        completedAt: isDone ? new Date() : null,
      },
      create: {
        habitId,
        userId,
        date: targetDate,
        status: parsed.data.status,
        failureReason: parsed.data.failureReason || null,
        note: parsed.data.note || null,
        completedAt: isDone ? new Date() : null,
      },
    });
    await invalidateCache(`analytics:${userId}`, `dashboard:${userId}`);
    return NextResponse.json({ success: true, data: log });
  } catch (err) {
    logError("habit-log POST", err);
    return NextResponse.json({ error: "Failed to save log" }, { status: 500 });
  }
}

// DELETE /api/habits/[id]/log — undo log for today or a specific date
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  const { id: habitId } = await params;

  // Verify habit ownership
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId, isArchived: false },
  });
  if (!habit) return NextResponse.json({ error: "Habit not found" }, { status: 404 });

  const url = new URL(req.url);
  const dateParam = url.searchParams.get("date");

  const userRecord = await prisma.user.findUnique({ where: { id: userId }, select: { timezone: true } });
  let targetDate = getTodayForTimezone(userRecord?.timezone || "Asia/Kolkata");
  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    const [y, m, d] = dateParam.split("-").map(Number);
    targetDate = new Date(Date.UTC(y, m - 1, d));
  }

  try {
    await prisma.habitLog.deleteMany({
      where: { habitId, userId, date: targetDate },
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    logError("habit-log DELETE", err);
    return NextResponse.json({ error: "Failed to undo log" }, { status: 500 });
  }
}
