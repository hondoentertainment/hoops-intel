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
      await expect(page.getByText(/Week of /).filter({ visible: true }).first()).toBeVisible();
      const stamp = await page.getByText(/Week of /).filter({ visible: true }).first().innerText();
      const editionYear = Number(stamp.match(/\b(20\d{2})\b/)?.[1]);
      expect(editionYear).toBeGreaterThan(2000);
      const headerYears = await page.locator("header, .hi-lede, .desk-chip, p.text-xs").allTextContents();
      for (const text of headerYears) {
        const years = [...text.matchAll(/\b(20\d{2})\b/g)].map((match) => Number(match[1]));
        if (years.some((year) => year > editionYear) && !years.includes(editionYear) && /Updated|Week of/.test(text)) {
          throw new Error(`weekly header shows a year later than the edition: ${text}`);
        }
      }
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
      await expect(page.getByText(/Updated [A-Z][a-z]+ \d{1,2}, 20\d{2}/).filter({ visible: true })).toBeVisible();
      await expect(page.getByText(/Week of /).filter({ visible: true }).first()).toBeVisible();
      const stamp = await page.getByText(/Updated [A-Z][a-z]+ \d{1,2}, 20\d{2}|Week of /).filter({ visible: true }).first().innerText();
      const editionYear = Number(stamp.match(/\b(20\d{2})\b/)?.[1]);
      expect(editionYear).toBeGreaterThan(2000);
      const headerYears = await page.locator("header, .hi-lede, .desk-chip, p.text-xs").allTextContents();
      for (const text of headerYears) {
        const years = [...text.matchAll(/\b(20\d{2})\b/g)].map((match) => Number(match[1]));
        if (years.some((year) => year > editionYear) && !years.includes(editionYear) && /Updated|Week of/.test(text)) {
          throw new Error(`weekly header shows a year later than the edition: ${text}`);
        }
      }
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
