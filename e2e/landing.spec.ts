import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
  test("should load", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Secret Santa");
    await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
  });

  test("should navigate to sign-in via sign-up", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Sign in with Google" })).toBeVisible();
    await page.goto("/sign-up");
    await expect(page).toHaveURL(/\/sign-up/);
    await page.getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/sign-in/);
  });
});

test.describe("Sign-in", () => {
  test("should show sign-up option", async ({ page }) => {
    await page.goto("/sign-in");
    await expect(page.locator("text=Create one")).toBeVisible();
  });
});

test.describe("Sign-up", () => {
  test("should show sign-up form", async ({ page }) => {
    await page.goto("/sign-up");
    await expect(page.locator("[data-slot='card-title']")).toContainText("Create account");
    await expect(page.getByLabel(/Name/)).toBeVisible();
    await expect(page.getByLabel(/Email/)).toBeVisible();
    await expect(page.getByLabel(/Password/)).toBeVisible();
  });
});