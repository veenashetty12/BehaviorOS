import { PrismaClient } from "@prisma/client";

// Bug #8: Connection pooling for Neon free tier
// Neon free tier = limited connections. Set pool size low to prevent P1001 errors.
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    // Note: Connection pool is configured via DATABASE_URL params:
    // ?connection_limit=3&pool_timeout=10
    // Add these to your DATABASE_URL in .env.local if using Neon free tier
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
