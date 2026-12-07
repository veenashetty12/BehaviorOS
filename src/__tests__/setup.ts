import { vi } from "vitest";

// Mock Prisma
vi.mock("@/lib/db", () => ({
  default: {
    habit: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    habitLog: {
      findMany: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
      deleteMany: vi.fn(),
    },
    dailyCheckin: {
      findMany: vi.fn(),
      upsert: vi.fn(),
    },
    correlation: {
      upsert: vi.fn(),
      findMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    prediction: {
      upsert: vi.fn(),
      findMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    weeklyReport: {
      create: vi.fn(),
      findFirst: vi.fn(),
    },
    pushSubscription: {
      findMany: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

// Mock Clerk
vi.mock("@clerk/nextjs/server", () => ({
  auth: vi.fn(() => Promise.resolve({ userId: "user_test123" })),
  currentUser: vi.fn(() =>
    Promise.resolve({ id: "user_test123", emailAddresses: [{ emailAddress: "test@example.com" }] })
  ),
}));

// Mock next/server
vi.mock("next/server", async () => {
  const actual = await vi.importActual<typeof import("next/server")>("next/server");
  return {
    ...actual,
    after: vi.fn((fn: () => Promise<void>) => fn()),
  };
});

// Silence console.error in tests
vi.spyOn(console, "error").mockImplementation(() => {});
