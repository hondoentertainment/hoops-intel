import { test, expect } from "@playwright/test";

test("power rankings render a full board or an honest hold", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/power-rankings", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Power Rankings" })).toBeVisible();
  const board = page.getByRole("list", { name: "Power rankings" });
  const held = page.getByRole("heading", { name: /waiting on ESPN|until the table is complete|incomplete/i });
  await expect(board.or(held)).toBeVisible({ timeout: 20_000 });
  if (await board.isVisible()) {
    await expect(board.getByRole("listitem")).toHaveCount(30);
  }
  expect(errors, errors.join("\n")).toHaveLength(0);
});

test("award races render both threads or an honest hold", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/awards", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Award races" })).toBeVisible();
  const mvp = page.getByRole("heading", { name: "MVP race" });
  const held = page.getByRole("heading", { name: /waiting on ESPN|need team records/i });
  await expect(mvp.or(held)).toBeVisible({ timeout: 25_000 });
  if (await mvp.isVisible()) {
    await expect(page.getByRole("heading", { name: "Rookie of the Year race" })).toBeVisible();
  }
  expect(errors, errors.join("\n")).toHaveLength(0);
});
