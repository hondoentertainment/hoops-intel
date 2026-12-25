import { expect, test, type Locator } from "@playwright/test";
import { publishedGamePreviews as gamePreviews } from "../client/src/lib/publishedGamePreviews";
import { straightUpSide } from "../client/src/lib/deskRecordBadge";
import { isPlayoffsActive } from "../client/src/lib/playoffData";
import { parseWinnerFromPrediction } from "../client/src/lib/editionPredictionStats";

const RECORD = /Desk is \d+-\d+ straight up this season/;
const WAGERING = /spread|ATS|odds|wager|moneyline|\bcover\b|betting/i;
const hasDeskCall = (game: { prediction?: string; homeTeam: string; awayTeam: string; featured?: boolean }) =>
  Boolean(straightUpSide(game.prediction, game.homeTeam, game.awayTeam) || game.featured);

async function verifyBadge(badge: Locator) {
  await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute("href", "/performance");
  await expect(badge).toContainText(RECORD);
  await expect(badge).not.toContainText(WAGERING);
}

test("the straight-up desk record follows published phone and desktop calls", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const phoneBadges = page.locator("[data-testid=desk-record-badge]:visible");
  if (gamePreviews.slice(0, 2).some(hasDeskCall)) {
    await verifyBadge(phoneBadges.first());
    await phoneBadges.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.screenshot({ path: testInfo.outputPath("desk-record-home-390.png") });
  } else {
    await expect(phoneBadges).toHaveCount(0);
    if (gamePreviews.length === 0) {
      await expect(page.getByTestId("mobile-home")).toContainText(/No games on tonight.s slate/);
    }
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  const deskBadges = page.locator("[data-testid=desk-record-badge]:visible");
  if (gamePreviews.some(hasDeskCall)) {
    await verifyBadge(deskBadges.first());
    await deskBadges.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.screenshot({ path: testInfo.outputPath("desk-record-home-desktop.png") });
  } else {
    await expect(deskBadges).toHaveCount(0);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pick-em", { waitUntil: "domcontentloaded" });
  const pick = page.getByTestId("mobile-pickem").filter({ visible: true });
  const pickBadges = pick.getByTestId("desk-record-badge");
  await expect(pick).toBeVisible();
  if (gamePreviews.length === 0 && !isPlayoffsActive()) {
    await expect(pick.getByRole("heading", { name: "Board closed" })).toBeVisible();
    await expect(pick).toContainText(/No games on tonight.s slate/);
  } else {
    const postedWinners = gamePreviews.some((game) => parseWinnerFromPrediction(game.prediction ?? ""));
    await expect(pick).toContainText(postedWinners ? "The desk picked" : "The desk has not posted winners");
  }
  if (gamePreviews.some(hasDeskCall)) {
    await verifyBadge(pickBadges.first());
    await pickBadges.first().evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.screenshot({ path: testInfo.outputPath("desk-record-pickem-390.png") });
  } else {
    await expect(pickBadges).toHaveCount(0);
  }

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/tonight", { waitUntil: "domcontentloaded" });
  const cards = page.getByTestId("tonight-game-card");
  await expect(cards).toHaveCount(gamePreviews.length);
  for (const [index, game] of gamePreviews.entries()) {
    const card = cards.nth(index);
    await expect(card).toBeVisible();
    const badge = card.getByTestId("desk-record-badge");
    const winner = straightUpSide(game.prediction, game.homeTeam, game.awayTeam);
    if (hasDeskCall(game)) await verifyBadge(badge);
    else await expect(badge).toHaveCount(0);
    if (winner) await expect(card.getByTestId("desk-call")).toContainText(`Desk call · ${winner} wins`);
  }
  if (gamePreviews.length === 0) {
    await expect(page.locator(".hi-wide-only .hi-empty-state")).toBeVisible();
    await expect(page.getByTestId("tonight-health-link")).toBeVisible();
  }
  const calledIndex = gamePreviews.findIndex(hasDeskCall);
  if (calledIndex >= 0) {
    const badge = cards.nth(calledIndex).getByTestId("desk-record-badge");
    await badge.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.screenshot({ path: testInfo.outputPath("desk-record-tonight-desktop.png") });
    await badge.click();
    await expect(page).toHaveURL(/\/performance$/);
  } else {
    // A dark slate does not erase the historical season record.
    await page.goto("/performance", { waitUntil: "domcontentloaded" });
  }
  await expect(page.getByRole("heading", { name: "Desk straight-up record" })).toBeVisible();
});
