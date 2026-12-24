import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/db";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { PRO_PLAN_ACTIVE } from "@/lib/plan";
import { z } from "zod";

export const runtime = "nodejs";

function generateReferralCode(userId: string): string {
  const suffix = userId.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase();
  const rand = randomBytes(3).toString("hex").toUpperCase();
  return `BOS-${suffix}-${rand}`;
}

/** GET /api/account/referral — get or lazily generate user's referral code + count */
export async function GET() {
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { referralCode: true, referredBy: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let code = user.referralCode;
    if (!code) {
      code = generateReferralCode(userId);
      await prisma.user.update({
        where: { id: userId },
        data: { referralCode: code },
      });
    }

    const referralCount = await prisma.user.count({
      where: { referredBy: code },
    });

    return NextResponse.json({
      data: {
        referralCode: code,
        referralCount,
        referredBy: user.referredBy,
        rewardMonthsEarned: referralCount,
      },
    });
  } catch (err) {
    logError("referral GET", err);
    return NextResponse.json({ error: "Failed to fetch referral info" }, { status: 500 });
  }
}

const ApplyReferralSchema = z.object({
  code: z.string().min(4).max(32),
});

/** POST /api/account/referral — apply a friend's referral code (once per user) */
export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const body = await req.json();
    const parsed = ApplyReferralSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid referral code format" }, { status: 400 });
    }

    const code = parsed.data.code.trim().toUpperCase();
    const [currentUser, referrer] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { referralCode: true, referredBy: true, trialEndsAt: true },
      }),
      prisma.user.findUnique({
        where: { referralCode: code },
        select: { id: true, referralCode: true },
      }),
    ]);

    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (currentUser.referredBy) {
      return NextResponse.json({ error: "Referral code already applied" }, { status: 400 });
    }
    if (!referrer || referrer.id === userId) {
      return NextResponse.json({ error: "Referral code not found or invalid" }, { status: 404 });
    }

    // Grant 14-day bonus trial only when Pro is active
    const now = new Date();
    const baseDate = currentUser.trialEndsAt && currentUser.trialEndsAt > now ? currentUser.trialEndsAt : now;
    const extendedTrialEnd = PRO_PLAN_ACTIVE
      ? new Date(baseDate.getTime() + 14 * 24 * 60 * 60 * 1000)
      : null;

    const updated = await prisma.user.updateMany({
      where: { id: userId, referredBy: null },
      data: {
        referredBy: code,
        ...(PRO_PLAN_ACTIVE ? { trialStartedAt: now, trialEndsAt: extendedTrialEnd } : {}),
      },
    });

    if (updated.count === 0) {
      return NextResponse.json({ error: "Referral code already applied" }, { status: 400 });
    }

    return NextResponse.json({
      data: {
        applied: true,
        referredBy: code,
        trialEndsAt: extendedTrialEnd,
      },
    });
  } catch (err) {
    logError("referral POST", err);
    return NextResponse.json({ error: "Failed to apply referral code" }, { status: 500 });
  }
}
