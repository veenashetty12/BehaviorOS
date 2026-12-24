import { NextRequest, NextResponse } from "next/server";
import { logError, apiGuard, isGuardError } from "@/lib/api-guard";
import { validateOrigin } from "@/lib/csrf";
import { prisma } from "@/lib/db";
import { z } from "zod";

export const runtime = "nodejs";

const httpsEndpointSchema = z
  .string()
  .url()
  .max(2048)
  .refine((val) => {
    try {
      return new URL(val).protocol === "https:";
    } catch {
      return false;
    }
  }, "Push endpoint must use HTTPS");

const SubscribeSchema = z.object({
  endpoint: httpsEndpointSchema,
  keys: z.object({
    p256dh: z.string().min(1).max(512),
    auth: z.string().min(1).max(512),
  }),
});

export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const body = await req.json();
    const parsed = SubscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid subscription data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { endpoint, keys } = parsed.data;

    const db = prisma as unknown as {
      pushSubscription: {
        upsert: (args: {
          where: { endpoint: string };
          update: { keys: unknown; userId: string };
          create: { endpoint: string; keys: unknown; userId: string };
        }) => Promise<{ id: string }>;
      };
    };

    await db.pushSubscription.upsert({
      where: { endpoint },
      update: { keys, userId },
      create: { endpoint, keys, userId },
    });

    return NextResponse.json({ data: { subscribed: true } });
  } catch (err) {
    logError("push subscribe POST", err);
    return NextResponse.json({ error: "Failed to save subscription" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    const body = await req.json();
    const endpoint = z.string().url().safeParse(body?.endpoint);
    if (!endpoint.success) {
      return NextResponse.json({ error: "Invalid endpoint" }, { status: 400 });
    }

    const db = prisma as unknown as {
      pushSubscription: {
        deleteMany: (args: { where: { endpoint: string; userId: string } }) => Promise<unknown>;
      };
    };

    await db.pushSubscription.deleteMany({
      where: { endpoint: endpoint.data, userId },
    });

    return NextResponse.json({ data: { unsubscribed: true } });
  } catch (err) {
    logError("push subscribe DELETE", err);
    return NextResponse.json({ error: "Failed to remove subscription" }, { status: 500 });
  }
}
