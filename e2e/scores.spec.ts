import { expect, test } from "@playwright/test";
import { gamePreviews, gameResults, statLeaders } from "../client/src/lib/pulseData";

for (const width of [375, 768, 1440]) {
  test(`Scores shows the full edition and links to every recap at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const home = page.getByRole("main");
    await expect(home.getByRole("heading", { level: 1 })).toBeVisible();

    // The desktop camp edition has no score rail. A direct visit must still
    // work when neither a final nor a scheduled game has been published.
    if (gameResults.length === 0 && gamePreviews.length === 0) {
      await page.goto("/scores");
    } else {
      const rail = home.getByTestId("last-night-rail");
      if (width < 768) {
        const mobile = home.getByTestId("mobile-home");
        await expect(mobile.locator("section").first()).toHaveCSS("padding-left", "16px");
        if (gameResults.length) {
          await expect(mobile.getByTestId("mobile-last-night").locator("a").first()).toHaveCSS("padding-right", "12px");
        }
      } else {
        await expect(rail.locator("#last-night-rail-title").locator("..")).toHaveCSS("padding-left", "20px");
        if (statLeaders.length) {
          await expect(home.locator("#quick-hits-title")).toHaveCSS("margin-bottom", "12px");
        }
        if (gamePreviews.length) {
          const card = home.getByTestId("tonight-game-link").first().locator("a").first();
          await expect(card).toHaveCSS("padding-left", "16px");
          await expect(card).toHaveCSS("padding-top", "12px");
        }
      }
      const link = width >= 768 && gameResults.length > 6
        ? rail.getByRole("link", { name: `All ${gameResults.length} finals` })
        : home.getByRole("link", { name: /All scores/i });
      await link.click();
    }

    await expect(page).toHaveURL(/\/scores\/?$/);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1, name: "Scores" })).toBeVisible();
    // Both layouts are in the HTML. A hidden copy of a game must not count.
    const visibleGames = main.locator('a[href^="/game/"]:visible');
    const finals = visibleGames.filter({ hasText: /final/i });
    await expect(finals).toHaveCount(gameResults.length);
    if (!gameResults.length) {
      await expect(main.getByText("No finals on this slate.", { exact: true }).filter({ visible: true })).toBeVisible();
    } else {
      await expect(visibleGames.first()).toHaveAttribute("href", `/game/${gameResults[0]!.gameId}`);
      for (const [i, game] of gameResults.entries()) {
        const row = finals.nth(i);
        await expect(row).toHaveAttribute("href", `/game/${game.gameId}`);
        await expect(row).toContainText(game.awayTeam);
        await expect(row).toContainText(String(game.awayScore));
        await expect(row).toContainText(game.homeTeam);
        await expect(row).toContainText(String(game.homeScore));
      }
    }
    if (gamePreviews.length) {
      await expect(main.getByRole("heading", { name: "Tonight", exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  });
}
