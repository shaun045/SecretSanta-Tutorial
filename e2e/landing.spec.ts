import { test, expect } from "@playwright/test";

test.describe("Landing page", () => {
  test("should load", async ({ page }) => {
    await page.goto("/");
    expect(page.title()).toBe("Secret Santa");
    await expect(page.locator("text=Sign in with Google")).toBeVisible();
  });

  test("should navigate to sign-in", async ({ page }) => {
    await page.goto("/");
    await page.locator("text=Sign in with Google").click();
    expect(page.url()).toBe("/sign-in");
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
    await expect(page.locator("text=Create account")).toBeVisible();
    await expect(page.locator("input[name='name']")).toBeVisible();
    await expect(page.locator("input[name='email']")).toBeVisible();
    await expect(page.locator("input[name='password']")).toBeVisible();
  });
});