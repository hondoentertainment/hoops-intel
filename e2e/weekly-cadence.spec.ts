import { test, expect, type Page } from "@playwright/test";

async function overflowPx(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return Math.max(0, doc.scrollWidth - window.innerWidth);
  });
}

for (const width of [375, 1440] as const) {
  test.describe(`weekly snapshot cadence @ ${width}px`, () => {
    test.use({ viewport: { width, height: width === 375 ? 812 : 900 } });

    test(`/community-pulse shows live SAS record, snapshot badge, and next update`, async ({ page }) => {
      await page.goto("/community-pulse", { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("weekly-cadence")).toBeVisible();
      await expect(page.getByTestId("weekly-snapshot-label")).toContainText("Weekly snapshot · Generated");
      await expect(page.getByTestId("weekly-next-update")).toContainText("Next update:");
      await expect(page.locator("body")).not.toContainText("December 28, 2027");
      await expect(page.locator("body")).not.toContainText("December 28–3, 2027");
      await expect(page.getByText(/Week of December 28, 2026/).first()).toBeVisible();
      await expect(page.getByTestId("weekly-narrative")).not.toContainText("24-6");
      await expect(page.getByTestId("weekly-live-record")).toContainText("Live SAS");
      expect(await overflowPx(page), `/community-pulse overflow at ${width}px`).toBe(0);
      await page.screenshot({
        path: `/opt/cursor/artifacts/community-pulse-${width}.png`,
        fullPage: false,
      });
    });

    test(`/trade-value shows weekly snapshot and next update`, async ({ page }) => {
      await page.goto("/trade-value", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: /Trade Value Index/i })).toBeVisible();
      await expect(page.getByTestId("weekly-cadence")).toBeVisible();
      await expect(page.getByTestId("weekly-next-update")).toContainText("Next update:");
      await expect(page.locator("body")).not.toContainText("December 28, 2027");
      await expect(page.locator("body")).not.toContainText("December 28–3, 2027");
      await expect(page.getByText(/Updated December 28, 2026/)).toBeVisible();
      await expect(page.getByText(/Week of December 28, 2026/).first()).toBeVisible();
      expect(await overflowPx(page), `/trade-value overflow at ${width}px`).toBe(0);
      await page.screenshot({
        path: `/opt/cursor/artifacts/trade-value-${width}.png`,
        fullPage: false,
      });
    });

    test(`/lineups shows weekly snapshot and next update`, async ({ page }) => {
      await page.goto("/lineups", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: /Lineup intelligence/i })).toBeVisible();
      await expect(page.getByTestId("weekly-cadence")).toBeVisible();
      await expect(page.getByTestId("weekly-next-update")).toContainText("Next update:");
      expect(await overflowPx(page), `/lineups overflow at ${width}px`).toBe(0);
    });
  });
}
