import { test, expect } from "@playwright/test";

/** Smoke tests — verify critical pages load and return expected content */

test.describe("Public pages", () => {
  test("landing page loads with CTA", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/BehaviorOS/i);
    // CTA should be visible
    await expect(page.getByRole("link", { name: /get started|sign up|start free/i }).first()).toBeVisible();
  });

  test("sign-in page renders Clerk form", async ({ page }) => {
    await page.goto("/sign-in");
    // Clerk renders an email input
    await expect(page.locator("input[type='email'], input[name='identifier']").first()).toBeVisible({ timeout: 10000 });
  });
});

test.describe("API — public endpoints", () => {
  test("GET /api/habits/templates returns packs", async ({ request }) => {
    const res = await request.get("/api/habits/templates");
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json).toHaveProperty("data.packs");
    expect(json.data.packs.length).toBeGreaterThan(0);
  });
});

test.describe("API — auth-required endpoints return 401", () => {
  test("GET /api/analytics/heatmap without auth returns 401", async ({ request }) => {
    const res = await request.get("/api/analytics/heatmap");
    // Clerk should redirect or return 401
    expect([401, 302, 307]).toContain(res.status());
  });

  test("GET /api/analytics/streak-recovery without auth returns 401", async ({ request }) => {
    const res = await request.get("/api/analytics/streak-recovery");
    expect([401, 302, 307]).toContain(res.status());
  });

  test("GET /api/analytics/habit-stacks without auth returns 401", async ({ request }) => {
    const res = await request.get("/api/analytics/habit-stacks");
    expect([401, 302, 307]).toContain(res.status());
  });
});

test.describe("API — cron endpoints reject without secret", () => {
  test("GET /api/cron/compute without CRON_SECRET returns 401", async ({ request }) => {
    const res = await request.get("/api/cron/compute");
    expect(res.status()).toBe(401);
  });

  test("GET /api/cron/weekly-report without CRON_SECRET returns 401", async ({ request }) => {
    const res = await request.get("/api/cron/weekly-report");
    expect(res.status()).toBe(401);
  });
});
