import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError } from "@/lib/api-guard";
import { razorpay, RAZORPAY_PLANS, PlanKey } from "@/lib/razorpay";
import { PAYMENTS_ENABLED } from "@/lib/plan";

const orderSchema = z.object({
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
    const body = await req.json().catch(() => ({}));
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid plan type" }, { status: 422 });
    }

    const planType = parsed.data.planType as PlanKey;
    const plan = RAZORPAY_PLANS[planType];

    let orderId = `order_${Date.now()}`;

    // Attempt to create real Razorpay Order
    if (
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_ID !== "rzp_test_placeholder" &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.RAZORPAY_KEY_SECRET !== "placeholder_secret"
    ) {
      try {
        const order = await razorpay.orders.create({
          amount: plan.amount,
          currency: plan.currency,
          receipt: `rcpt_${userId.slice(-6)}_${Date.now().toString().slice(-6)}`,
          notes: {
            userId,
            planType,
            planId: plan.id,
          },
        });
        orderId = order.id;
      } catch (rErr) {
        logError("razorpay/order create", rErr);
        const msg =
          (rErr as { error?: { description?: string } })?.error?.description ||
          "Razorpay order creation failed. Verify your Razorpay Key ID & Secret.";
        return NextResponse.json({ error: msg }, { status: 502 });
      }
    } else {
      // Local development sandbox order
      orderId = `order_test_${Date.now()}`;
    }

    // Persist Payment record in DB
    try {
      await prisma.payment.create({
        data: {
          userId,
          orderId,
          amount: plan.amount,
          currency: plan.currency,
          status: "created",
          plan: plan.id,
        },
      });
    } catch (dbErr) {
      console.warn("[Razorpay Order API] Could not record payment in DB:", dbErr);
    }

    return NextResponse.json({
      success: true,
      orderId,
      amount: plan.amount,
      currency: plan.currency,
      planName: plan.name,
      planType,
      keyId: (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID !== "rzp_test_placeholder")
        ? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
        : (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== "rzp_test_placeholder")
        ? process.env.RAZORPAY_KEY_ID
        : "rzp_test_placeholder",
    });
  } catch (err) {
    logError("razorpay/order", err);
    return NextResponse.json({ error: "Failed to initialize payment order" }, { status: 500 });
  }
}
