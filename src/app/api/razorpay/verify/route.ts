import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { PAYMENTS_ENABLED } from "@/lib/plan";

const verifySchema = z.object({
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().min(1),
});

function computeProExpiry(planId: string, baseDate: Date): Date {
  const days = planId === "pro_yearly" ? 365 : 30;
  return new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
}

export async function POST(req: NextRequest) {
  if (!PAYMENTS_ENABLED) {
    return NextResponse.json(
      { error: "Payments are currently disabled. Pro plan is coming soon." },
      { status: 503 }
    );
  }

  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  }

  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification data", details: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const { orderId, paymentId, signature } = parsed.data;

    // Tie order strictly to authenticated user
    const payment = await prisma.payment.findFirst({
      where: { orderId, userId },
    });

    if (!payment) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Idempotent guard — repeated verify calls do not extend access twice
    if (payment.status === "paid") {
      return NextResponse.json({
        success: true,
        message: "Payment already verified.",
        plan: "pro",
      });
    }

    const isValid = verifyRazorpaySignature(orderId, paymentId, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { proExpiresAt: true },
    });
    const now = new Date();
    const baseDate =
      existingUser?.proExpiresAt && existingUser.proExpiresAt > now
        ? existingUser.proExpiresAt
        : now;
    const proExpiresAt = computeProExpiry(payment.plan, baseDate);

    // Atomically mark payment paid and upgrade user
    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: { status: "paid", paymentId },
      }),
      prisma.user.update({
        where: { id: userId },
        data: { plan: "pro", proExpiresAt },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully. Welcome to BehaviorOS Pro! ⚡",
      plan: "pro",
      proExpiresAt,
    });
  } catch (err) {
    logError("razorpay/verify", err);
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 });
  }
}
