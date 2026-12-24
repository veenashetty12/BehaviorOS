import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { getEffectivePlan, trialDaysRemaining, PRO_PLAN_ACTIVE } from "@/lib/plan";

export const runtime = "nodejs";

/** GET /api/account/trial — get current effective plan & trial status */
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true, trialStartedAt: true, trialEndsAt: true },
    });

    if (!user) {
      return NextResponse.json({
        data: { effectivePlan: "free", trialUsed: false, daysRemaining: 0 },
      });
    }

    return NextResponse.json({
      data: {
        effectivePlan: getEffectivePlan(user),
        trialUsed: !!user.trialStartedAt,
        daysRemaining: trialDaysRemaining(user),
        trialEndsAt: user.trialEndsAt,
      },
    });
  } catch (err) {
    logError("trial GET", err);
    return NextResponse.json({ error: "Failed to fetch trial status" }, { status: 500 });
  }
}

/** POST /api/account/trial — activate 7-day Pro trial (one-time per user) */
export async function POST(req: NextRequest) {
  if (!PRO_PLAN_ACTIVE) {
    return NextResponse.json(
      { error: "Pro plan and free trials are currently disabled." },
      { status: 403 }
    );
  }
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true, trialStartedAt: true, trialEndsAt: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.plan === "pro") {
      return NextResponse.json({ error: "Already on Pro plan" }, { status: 400 });
    }

    if (user.trialStartedAt) {
      return NextResponse.json(
        { error: "7-day free trial has already been used" },
        { status: 400 }
      );
    }

    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const updated = await prisma.user.updateMany({
      where: { id: userId, trialStartedAt: null, plan: { not: "pro" } },
      data: {
        trialStartedAt: now,
        trialEndsAt,
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { error: "7-day free trial has already been used" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      data: {
        effectivePlan: "trial",
        trialStartedAt: now,
        trialEndsAt,
        daysRemaining: 7,
      },
    });
  } catch (err) {
    logError("trial POST", err);
    return NextResponse.json({ error: "Failed to start trial" }, { status: 500 });
  }
}
