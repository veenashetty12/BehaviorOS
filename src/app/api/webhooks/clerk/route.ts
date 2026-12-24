import { Webhook } from "svix";
import { headers } from "next/headers";
import { WebhookEvent } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing CLERK_WEBHOOK_SECRET" }, { status: 500 });
  }

  // Verify the webhook came from Clerk
  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  // Verify over raw request text bytes so Svix HMAC matches
  const body = await req.text();

  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  // ── user.created ──────────────────────────────────
  if (evt.type === "user.created") {
    const { id, email_addresses, first_name, last_name } = evt.data;
    const email = email_addresses[0]?.email_address;
    const name = [first_name, last_name].filter(Boolean).join(" ") || null;

    try {
      const safeEmail = email || '';
      if (!safeEmail) {
        console.warn(`[webhook] No email provided for user ${id}`);
      }
      await prisma.user.upsert({
        where: { id },
        update: {
          email: safeEmail,
          name,
        },
        create: {
          id,           // Clerk user ID is our PK
          email: safeEmail,
          name,
        },
      });
      console.log(`[webhook] User created/updated: ${id} (${safeEmail})`);
    } catch (err) {
      console.error('[webhook]', err instanceof Error ? err.message : 'Unknown error');
      return NextResponse.json({ error: "DB error" }, { status: 500 });
    }
  }

  // ── user.updated ──────────────────────────────────
  if (evt.type === "user.updated") {
    const { id, email_addresses, first_name, last_name } = evt.data;
    const email = email_addresses[0]?.email_address;
    const name = [first_name, last_name].filter(Boolean).join(" ") || null;

    try {
      const safeEmail = email || '';
      if (!safeEmail) {
        console.warn(`[webhook] No email provided for user update ${id}`);
      }
      await prisma.user.update({
        where: { id },
        data: { email: safeEmail, name },
      });
    } catch (err) {
      console.error('[webhook]', err instanceof Error ? err.message : 'Unknown error');
    }
  }

  // ── user.deleted ──────────────────────────────────
  if (evt.type === "user.deleted") {
    const { id } = evt.data;
    try {
      // Soft delete — 30-day grace period per docs
      await prisma.user.update({
        where: { id: id! },
        data: { deletedAt: new Date() },
      });
      console.log(`[webhook] User soft-deleted: ${id}`);
    } catch (err) {
      console.error('[webhook]', err instanceof Error ? err.message : 'Unknown error');
    }
  }

  return NextResponse.json({ received: true });
}
