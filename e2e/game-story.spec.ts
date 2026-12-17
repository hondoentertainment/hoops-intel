import { test, expect, type Page } from "@playwright/test";
import { gamePreviews, gameResults } from "../client/src/lib/pulseData";

// Game ids come from the morning edition, not a pinned night. A later edition
// commit must not send these tests to a matchup that is no longer on the desk.

function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const scroller = document.querySelector(".hi-app-scroll");
    const node = scroller ?? document.documentElement;
    return node.scrollWidth > node.clientWidth + 1;
  });
  expect(overflow, "game story overflows horizontally").toBe(false);
}

async function visibleStory(page: Page) {
  const story = page.getByTestId("game-story").filter({ visible: true });
  await expect(story).toBeVisible({ timeout: 10_000 });
  return story;
}

const preview = gamePreviews.find((game) => Boolean(game.gameId));
const finalGame = gameResults.find((game) => game.gameId && game.status === "final");

test("preview game story at 390px waits for tip", async ({ page }) => {
  test.skip(!preview?.gameId, "This edition has no upcoming game");
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/game/${preview!.gameId}`, { waitUntil: "domcontentloaded" });
  const story = await visibleStory(page);
  await expect(story).toContainText("Nothing is charted before a play is posted.");
  if (preview!.time) await expect(story).toContainText(preview!.time);
  await expect(story).not.toContainText("%");
  const box = await story.boundingBox();
  expect(box?.width ?? 0).toBeLessThanOrEqual(390);
  await noHorizontalOverflow(page);
  await story.screenshot({ path: test.info().outputPath("game-story-phone-390-upcoming.png") });
  expect(errors, errors.join("\n")).toHaveLength(0);
});

test("final game story at 390px uses ESPN or an honest empty state", async ({ page }) => {
  test.skip(!finalGame?.gameId, "This edition has no final");
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/game/${finalGame!.gameId}`, { waitUntil: "domcontentloaded" });
  const story = await visibleStory(page);
  await expect(story).toContainText("ESPN");
  await expect(story.getByText("Reading ESPN's play-by-play.")).toHaveCount(0, { timeout: 20_000 });
  const terminal = story.getByTestId("game-story-win-chart")
    .or(story.getByTestId("game-story-margin-chart"))
    .or(story.getByTestId("game-story-quarters"))
    .or(story.getByTestId("game-story-holding"));
  await expect(terminal.first()).toBeVisible();
  const buttons = story.getByRole("button");
  const count = await buttons.count();
  for (let i = 0; i < count; i += 1) {
    const box = await buttons.nth(i).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
  await noHorizontalOverflow(page);
  await story.scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath("game-story-phone-390.png") });
  await story.screenshot({ path: test.info().outputPath("game-story-phone-390-section.png") });
  expect(errors, errors.join("\n")).toHaveLength(0);
});

test("final game story on desktop is in the wide layout", async ({ page }) => {
  test.skip(!finalGame?.gameId, "This edition has no final");
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/game/${finalGame!.gameId}`, { waitUntil: "domcontentloaded" });
  const story = await visibleStory(page);
  await expect(story.getByRole("heading", { name: "How the game turned" })).toBeVisible();
  await expect(story.getByText("Reading ESPN's play-by-play.")).toHaveCount(0, { timeout: 20_000 });
  await expect(page.getByTestId("mobile-game")).toBeHidden();
  await noHorizontalOverflow(page);
  await story.scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath("game-story-desktop.png") });
  await story.screenshot({ path: test.info().outputPath("game-story-desktop-section.png") });
  expect(errors, errors.join("\n")).toHaveLength(0);
});
