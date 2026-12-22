import { expect, test } from "@playwright/test";
import { pulseIndex } from "../client/src/lib/pulseData";
import { playerSlug } from "../client/src/lib/identity";

test("a player page states the card and does not invent a form line", async ({ page }) => {
  // The desk changes daily; exercise a real card from the current edition.
  const card = pulseIndex[0];
  expect(card?.player, "the current edition must publish a Pulse Index card").toBeTruthy();
  await page.goto(`/player/${playerSlug(card.player)}`, { waitUntil: "domcontentloaded" });
  const take = page.getByTestId("player-desk-take-wide");
  await expect(take.getByRole("heading", { name: "Desk take" })).toBeVisible();
  await expect(take).toContainText("Today's card says:");
  await expect
    .poll(async () => {
      const chart = await take.getByTestId("player-desk-take-wide-chart").count();
      const text = await take.innerText();
      const gap = /unavailable|chart starts at|no counted games|no comparison line/.test(text);
      return chart === 1 || gap;
    }, { timeout: 20_000 })
    .toBe(true);
  await expect(take).not.toContainText(/moneyline|point spread|wager/i);
});

test("a thin shell stays noindex while the desk take stays honest", async ({ page }) => {
  await page.goto("/player/kawhi-leonard", { waitUntil: "domcontentloaded" });
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/i);
  const take = page.getByTestId("player-desk-take-wide");
  await expect(take.getByRole("heading", { name: "Desk take" })).toBeVisible();
  await expect(take).not.toContainText(/moneyline|point spread/i);
});

test("the phone team page shows the edition record, the wire, and a real slate or a gap", async ({ page }) => {
  test.setTimeout(70_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/team/sas", { waitUntil: "domcontentloaded" });
  const take = page.getByTestId("team-desk-take-phone");
  await expect(take.getByRole("heading", { name: "Desk take" })).toBeVisible();
  await expect(take).toContainText(/San Antonio Spurs are \d+-\d+ on (today's edition|live ESPN standings)/);
  await expect(take.getByRole("heading", { name: "Injury wire" })).toBeVisible();
  const settled = take.getByText(/decided regular-season|schedule is unavailable|not averaging opponents|not estimating a seed|no remaining regular-season/i);
  await expect(settled.first()).toBeVisible({ timeout: 40_000 });
  await expect(take).not.toContainText(/moneyline|point spread|wager/i);
});
