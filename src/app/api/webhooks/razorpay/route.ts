import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { PAYMENTS_ENABLED } from "@/lib/plan";

function computeProExpiry(planId: string, baseDate: Date): Date {
  const days = planId === "pro_yearly" ? 365 : 30;
  return new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
}

// POST /api/webhooks/razorpay — asynchronous payment fulfillment from Razorpay
// Always fails closed when secret is missing in any environment
export async function POST(req: NextRequest) {
  if (!PAYMENTS_ENABLED) {
    return NextResponse.json(
      { status: "disabled", message: "Razorpay webhook processing is currently disabled." },
      { status: 503 }
    );
  }

  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    const webhookSecret =
      process.env.RAZORPAY_WEBHOOK_SECRET ||
      process.env.RAZORPAY_KEY_SECRET ||
      "";

    // Fail closed in every environment when secret is missing
    if (!webhookSecret || webhookSecret === "placeholder_secret") {
      console.error("[Razorpay Webhook] Webhook secret not configured");
      return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const valid =
      !!signature &&
      expectedSignature.length === signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSignature, "hex"),
        Buffer.from(signature, "hex")
      );

    if (!valid) {
      console.warn("[Razorpay Webhook] Invalid signature rejected");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;

    if (eventType === "order.paid" || eventType === "payment.captured") {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id || event.payload?.order?.entity?.id;
      const paymentId = paymentEntity?.id;

      if (!orderId) {
        return NextResponse.json({ status: "ignored" });
      }

      const payment = await prisma.payment.findUnique({
        where: { orderId },
        select: { id: true, userId: true, status: true, plan: true },
      });

      if (!payment) {
        return NextResponse.json({ status: "order_not_found" });
      }

      // Idempotent guard — do not extend expiry twice
      if (payment.status === "paid") {
        return NextResponse.json({ status: "already_processed" });
      }

      const existingUser = await prisma.user.findUnique({
        where: { id: payment.userId },
        select: { proExpiresAt: true },
      });
      const now = new Date();
      const baseDate =
        existingUser?.proExpiresAt && existingUser.proExpiresAt > now
          ? existingUser.proExpiresAt
          : now;
      const proExpiresAt = computeProExpiry(payment.plan, baseDate);

      await prisma.$transaction([
        prisma.payment.update({
          where: { id: payment.id },
          data: { status: "paid", paymentId: paymentId || undefined },
        }),
        prisma.user.update({
          where: { id: payment.userId },
          data: { plan: "pro", proExpiresAt },
        }),
      ]);
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error("[Razorpay Webhook] Processing error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
