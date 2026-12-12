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
  planType: z.enum(["monthly", "yearly"]).default("monthly"),
});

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
      return NextResponse.json({ error: "Invalid payment verification data", details: parsed.error.flatten() }, { status: 422 });
    }

    const { orderId, paymentId, signature } = parsed.data;

    // Verify cryptographic signature
    const isValid = verifyRazorpaySignature(orderId, paymentId, signature);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    // 1. Update Payment status
    try {
      await prisma.payment.updateMany({
        where: { orderId, userId },
        data: {
          status: "paid",
          paymentId,
        },
      });
    } catch (pErr) {
      console.warn("[Razorpay Verify API] Failed to update Payment table:", pErr);
    }

    // 2. Upgrade User to Pro
    await prisma.user.upsert({
      where: { id: userId },
      update: { plan: "pro" },
      create: {
        id: userId,
        email: `${userId}@temp.behavioros.app`,
        plan: "pro",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully. Welcome to BehaviorOS Pro! ⚡",
      plan: "pro",
    });
  } catch (err) {
    logError("razorpay/verify", err);
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 });
  }
}
