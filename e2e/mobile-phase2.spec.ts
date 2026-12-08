import { test, expect, type Page } from "@playwright/test";

// Phone layouts for Pulse and Game. Assertions stay structural so a morning
// edition commit cannot fail the suite by changing a name or a final score.
// Same idea as the mobile desk unit fixtures: derive whatever is on the page,
// and never pin a game id from one night's slate.

test.use({ viewport: { width: 390, height: 844 } });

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
  expect(overflow, "phone layout overflows horizontally").toBe(false);
}

test("Pulse Index at 390px uses the phone board", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/pulse", { waitUntil: "domcontentloaded" });
  const board = page.getByTestId("mobile-pulse");
  await expect(board).toBeVisible();
  await expect(page.getByRole("heading", { name: "Who mattered last night" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Today" })).toHaveAttribute("aria-selected", "true");
  const today = page.getByRole("tab", { name: "Today" });
  const box = await today.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);

  const lead = page.getByTestId("mobile-pulse-lead");
  if (await lead.count()) {
    await expect(lead).toBeVisible();
  } else {
    await expect(board.getByText("No Pulse Index on this edition.")).toBeVisible();
  }

  await page.getByRole("tab", { name: "Movers" }).click();
  await expect(page.getByRole("tab", { name: "Movers" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "History" }).click();
  await expect(page.getByRole("tab", { name: "History" })).toHaveAttribute("aria-selected", "true");
  await noHorizontalOverflow(page);
  expect(errors, `uncaught page errors:\n${errors.join("\n")}`).toHaveLength(0);
});

test("Game page at 390px uses the phone scoreboard", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const href = await page.locator('a[href^="/game/"]').first().getAttribute("href");

  if (href) {
    await page.goto(href, { waitUntil: "domcontentloaded" });
    const game = page.getByTestId("mobile-game");
    await expect(game).toBeVisible({ timeout: 10_000 });
    await expect(game.getByRole("link", { name: "Scores" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "Recap" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("tab", { name: "Leaders" }).click();
    await expect(page.getByRole("tab", { name: "Leaders" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("tab", { name: "Pick ’Em & lines" }).click();
    await expect(page.getByRole("tab", { name: "Pick ’Em & lines" })).toHaveAttribute("aria-selected", "true");
    const score = await page.getByTestId("mobile-game-score").boundingBox();
    expect(score?.width ?? 0).toBeLessThanOrEqual(390);
    await noHorizontalOverflow(page);
  }

  await page.goto("/game/NOT-A-REAL-GAME", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "No Game Center match for this ID" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to scores" })).toBeVisible();
  expect(errors, `uncaught page errors:\n${errors.join("\n")}`).toHaveLength(0);
});
