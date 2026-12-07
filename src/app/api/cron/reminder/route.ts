import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendPushNotification } from "@/lib/push";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const users = await prisma.user.findMany({
      where: {
        deletedAt: null,
        dailyReminder: true,
        pushSubscriptions: { some: {} },
        checkins: {
          none: {
            date: { gte: todayStart },
          },
        },
      },
      select: {
        id: true,
        name: true,
        pushSubscriptions: {
          select: {
            id: true,
            endpoint: true,
            keys: true,
          },
        },
      },
      take: 200,
    });

    let notified = 0;
    let expiredRemoved = 0;

    for (const user of users) {
      for (const sub of user.pushSubscriptions) {
        const keys = sub.keys as { p256dh: string; auth: string };
        try {
          await sendPushNotification(
            { endpoint: sub.endpoint, keys },
            {
              title: "Daily Check-In Reminder",
              body: `Hey ${user.name || "there"}, log your habits & mood to keep your streak alive!`,
              url: "/dashboard",
            }
          );
          notified++;
        } catch (err: unknown) {
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode === 410 || statusCode === 404) {
            await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
            expiredRemoved++;
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: { usersMatched: users.length, notified, expiredRemoved },
    });
  } catch (error) {
    console.error("[cron/reminder]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
