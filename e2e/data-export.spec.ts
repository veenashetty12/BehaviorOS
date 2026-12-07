import { test, expect } from "@playwright/test";

test.describe("GDPR Data Export & Account API", () => {
  test("GET /api/account/export requires authentication", async ({ request }) => {
    const res = await request.get("/api/account/export");
    expect([401, 302, 307]).toContain(res.status());
  });

  test("GET /api/account/referral requires authentication", async ({ request }) => {
    const res = await request.get("/api/account/referral");
    expect([401, 302, 307]).toContain(res.status());
  });
});
