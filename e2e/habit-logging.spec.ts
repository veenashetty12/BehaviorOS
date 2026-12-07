import { test, expect } from "@playwright/test";

test.describe("Habit Logging & Templates API", () => {
  test("templates endpoint returns curated packs", async ({ request }) => {
    const res = await request.get("/api/habits/templates");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.data.packs)).toBe(true);
    expect(body.data.packs.length).toBeGreaterThanOrEqual(4);
  });

  test("POST /api/habits requires authentication", async ({ request }) => {
    const res = await request.post("/api/habits", {
      data: { name: "Morning Run", category: "health", habitType: "good" },
    });
    expect([401, 403, 302, 307]).toContain(res.status());
  });
});
