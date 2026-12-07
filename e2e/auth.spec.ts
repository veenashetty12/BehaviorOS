import { test, expect } from "@playwright/test";

test.describe("Auth & Onboarding Flow", () => {
  test("unauthenticated user visiting /dashboard is redirected to sign-in", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/sign-in/i, { timeout: 10000 });
  });

  test("sign-up page renders Clerk registration form", async ({ page }) => {
    await page.goto("/sign-up");
    await expect(
      page.locator("input[type='email'], input[name='emailAddress'], input[name='identifier']").first()
    ).toBeVisible({ timeout: 10000 });
  });
});
