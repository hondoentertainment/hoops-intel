import { test, expect, type Page } from "@playwright/test";

async function overflowPx(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return Math.max(0, doc.scrollWidth - window.innerWidth);
  });
}

async function editionYear(page: Page) {
  const text = await page.locator("body").innerText();
  const stamped = text.match(/No\.\s+\d+\s+·\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+(20\d{2})/);
  const year = Number(stamped?.[1]);
  expect(year).toBeGreaterThan(2000);
  return year;
}

async function assertWeeklyHeaderYears(page: Page) {
  const year = await editionYear(page);
  const labels = await page.getByText(/Updated [A-Z][a-z]+ \d{1,2}, 20\d{2}|Week of /).filter({ visible: true }).allTextContents();
  for (const text of labels) {
    const years = [...text.matchAll(/\b(20\d{2})\b/g)].map((match) => Number(match[1]));
    const updatedYear = Number(text.match(/Updated [A-Z][a-z]+ \d{1,2}, (20\d{2})/)?.[1]);
    if (updatedYear && updatedYear > year) {
      throw new Error(`Updated stamp shows a year later than the edition: ${text}`);
    }
    if (/Week of /.test(text) && years.some((value) => value > year) && !years.some((value) => value <= year)) {
      throw new Error(`week label shows a year later than the edition: ${text}`);
    }
  }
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
      await assertWeeklyHeaderYears(page);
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
      await assertWeeklyHeaderYears(page);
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
