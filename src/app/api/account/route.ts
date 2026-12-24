import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { validateOrigin } from "@/lib/csrf";
import { apiGuard, isGuardError, logError, markUserDeleted } from "@/lib/api-guard";
import { logAudit } from "@/lib/logger";
import { invalidateCache } from "@/lib/cache";
import { clerkClient } from "@clerk/nextjs/server";

// DELETE /api/account — self-service account deletion (GDPR Article 17)
export async function DELETE(req: NextRequest) {
  if (!validateOrigin(req)) return NextResponse.json({ error: "CSRF validation failed" }, { status: 403 });
  const guard = await apiGuard();
  if (isGuardError(guard)) return guard;
  const { userId } = guard;

  try {
    // 1. Mark user as soft-deleted in DB with timestamp
    await prisma.user.update({
      where: { id: userId },
      data: {
        deletedAt: new Date(),
        plan: "deleted",
      },
    });

    // 2. Archive all user habits
    await prisma.habit.updateMany({
      where: { userId },
      data: { isArchived: true },
    });

    // 3. Immediately block future API access & clear caches
    await Promise.allSettled([
      markUserDeleted(userId),
      invalidateCache(`dashboard:${userId}`, `analytics:${userId}`),
    ]);
    logAudit("account.deleted", userId);

    // 4. Delete user in Clerk
    try {
      const client = await clerkClient();
      await client.users.deleteUser(userId);
    } catch (clerkErr) {
      logError("clerk deleteUser", clerkErr);
    }

    return NextResponse.json({ success: true, message: "Account marked for deletion" });
  } catch (err) {
    logError("account DELETE", err);
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }
}
