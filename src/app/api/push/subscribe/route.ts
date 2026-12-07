import { NextRequest, NextResponse } from "next/server";
import { logError } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { apiGuard, isGuardError } from "@/lib/api-guard";
import { z } from "zod";

export const runtime = "nodejs";

const SubscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

function validateOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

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

    // PushSubscription model is in schema — use type assertion for new model
    const db = prisma as unknown as {
      pushSubscription: {
        upsert: (args: {
          where: { endpoint: string };
          update: { keys: unknown };
          create: { endpoint: string; keys: unknown; userId: string };
        }) => Promise<{ id: string }>;
      };
    };

    await db.pushSubscription.upsert({
      where: { endpoint },
      update: { keys },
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
