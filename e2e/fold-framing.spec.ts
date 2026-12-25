import { test, expect, type Page } from "@playwright/test";
import { gameResults } from "../client/src/lib/pulseData";
import { publishedGamePreviews as gamePreviews } from "../client/src/lib/publishedGamePreviews";

import { oddsBooksGames } from "../client/src/lib/oddsBooks";

async function settle(page: Page) {
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible({ timeout: 10_000 });
}

test("homepage last-night heading clears the tab bar at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await settle(page);

  const heading = page.getByRole("heading", { level: 1 }).filter({ visible: true }).first();
  const headline = (await heading.innerText()).trim();
  expect(headline.length).toBeLessThanOrEqual(90);

  const lastNight = page.getByRole("heading", { name: /Last night/i }).filter({ visible: true }).first();
  await expect(lastNight).toBeVisible();
  const lastNightBox = await lastNight.boundingBox();
  const tabbar = page.locator(".mobile-bottom-nav");
  await expect(tabbar).toBeVisible();
  const tabBox = await tabbar.boundingBox();
  expect(lastNightBox && tabBox).toBeTruthy();
  expect(lastNightBox!.y + lastNightBox!.height).toBeLessThan(tabBox!.y - 8);

  const firstFinal = page.getByTestId("mobile-last-night").locator("li").first();
  await expect(firstFinal).toBeVisible();
  const finalBox = await firstFinal.boundingBox();
  expect(finalBox).toBeTruthy();
  expect(finalBox!.y).toBeLessThan(tabBox!.y);
  expect(finalBox!.y + Math.min(finalBox!.height, 24)).toBeLessThan(tabBox!.y);
});

test("desktop last-night rail shows complete rows at 1440x900", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await settle(page);

  const heading = page.getByRole("heading", { level: 1 }).filter({ visible: true }).first();
  expect((await heading.innerText()).trim().length).toBeLessThanOrEqual(90);

  const rail = page.getByTestId("last-night-rail");
  await expect(rail).toBeVisible();
  const rows = rail.locator(".hi-last-night-row");
  const count = await rows.count();
  expect(count).toBeGreaterThan(0);

  expect(count).toBeLessThanOrEqual(6);
  const viewportBottom = 900;
  let fullyVisible = 0;
  for (let i = 0; i < count; i += 1) {
    const box = await rows.nth(i).boundingBox();
    expect(box, `rail row ${i} has no box`).toBeTruthy();
    const fullyAboveFold = box!.y >= 0 && box!.y + box!.height <= viewportBottom + 1;
    const sliced = box!.y < viewportBottom && box!.y + box!.height > viewportBottom + 1;
    expect(sliced, `rail row ${i} is sliced at the 900px fold`).toBe(false);
    expect(fullyAboveFold, `rail row ${i} must land fully above the 900px fold`).toBe(true);
    if (fullyAboveFold) fullyVisible += 1;
  }
  expect(fullyVisible).toBe(count);
  const finalsFooter = rail.getByRole("link", { name: /All \d+ finals/ });
  if (gameResults.length > 6) {
    await expect(finalsFooter).toBeVisible();
  } else {
    await expect(finalsFooter).toHaveCount(0);
    await expect(rail.getByRole("link", { name: /All scores/i })).toBeVisible();
  }
});

test("betting intel shows the published board or honest empty state at 375px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/betting-intel", { waitUntil: "domcontentloaded" });
  await settle(page);

  const strip = page.getByTestId("betting-status-strip");
  await expect(strip).toBeVisible();
  await expect(strip.getByText(/1-800-GAMBLER/)).toBeVisible();
  await expect(page.getByTestId("betting-lines-disclosure")).toBeVisible();

  const cards = page.getByTestId("betting-matchup-card");
  await expect(cards).toHaveCount(gamePreviews.length);
  const board = gamePreviews.length > 0
    ? cards.first()
    : oddsBooksGames.length > 0
      ? page.getByRole("heading", { name: "Books on the board" })
      : page.locator(".hi-empty-state").filter({ hasText: "No live board" });
  await expect(board).toBeVisible();
  if (gamePreviews.length === 0 && oddsBooksGames.length === 0) {
    await expect(board).toContainText(/does not invent spreads/);
  }
  const cardBox = await board.boundingBox();
  const tabbar = page.locator(".mobile-bottom-nav");
  const tabBox = await tabbar.boundingBox();
  expect(cardBox && tabBox).toBeTruthy();
  expect(cardBox!.y).toBeLessThan(tabBox!.y - 24);
});

test("standings intro stays compact and cushions use a single plus at 768px", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/standings", { waitUntil: "domcontentloaded" });
  await settle(page);
  await expect(page.getByTestId("standings-table").first()).toBeVisible({ timeout: 15_000 });

  await expect(page.getByText(/\+\+\d/)).toHaveCount(0);
  await expect(page.getByText(/\+\d+(\.\d+)? cushion/).first()).toBeVisible();

  const table = page.getByTestId("standings-table").first();
  const tableBox = await table.boundingBox();
  expect(tableBox).toBeTruthy();
  expect(tableBox!.y).toBeLessThan(500);
});
