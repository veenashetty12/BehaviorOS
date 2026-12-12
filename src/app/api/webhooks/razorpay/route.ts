import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { PAYMENTS_ENABLED } from "@/lib/plan";

// POST /api/webhooks/razorpay — asynchronous payment fulfillment from Razorpay
// Handles order.paid and payment.captured events even if the user closes their browser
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

    if (!webhookSecret || webhookSecret === "placeholder_secret") {
      if (process.env.NODE_ENV === "production") {
        console.error("[Razorpay Webhook] Webhook secret not configured in production");
        return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
      }
    } else {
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
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;

    // Handle order.paid or payment.captured
    if (eventType === "order.paid" || eventType === "payment.captured") {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id || event.payload?.order?.entity?.id;
      const paymentId = paymentEntity?.id;
      const notes = paymentEntity?.notes || event.payload?.order?.entity?.notes || {};
      const userId = notes.userId;

      if (orderId) {
        // Update payment table
        await prisma.payment.updateMany({
          where: { orderId },
          data: {
            status: "paid",
            paymentId: paymentId || undefined,
          },
        });
      }

      // Upgrade user to Pro if userId is known
      if (userId) {
        await prisma.user.update({
          where: { id: userId },
          data: { plan: "pro" },
        });
        console.log(`[Razorpay Webhook] User ${userId} upgraded to Pro plan via webhook.`);
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error("[Razorpay Webhook] Processing error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
