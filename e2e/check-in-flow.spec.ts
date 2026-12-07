import { test, expect } from "@playwright/test";

test.describe("Daily Check-in & Compute API", () => {
  test("POST /api/checkins rejects unauthenticated requests", async ({ request }) => {
    const res = await request.post("/api/checkins", {
      data: { mood: "happy", energyLevel: 8, sleepHours: 7.5 },
    });
    expect([401, 403, 302, 307]).toContain(res.status());
  });

  test("GET /api/analytics/time-of-day rejects unauthenticated requests", async ({ request }) => {
    const res = await request.get("/api/analytics/time-of-day");
    expect([401, 302, 307]).toContain(res.status());
  });
});
