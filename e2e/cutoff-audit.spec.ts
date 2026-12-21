import { test, expect, type Page } from "@playwright/test";

const VIEWPORTS = [
  { name: "iphone-375", width: 375, height: 812 },
  { name: "iphone-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1280", width: 1280, height: 800 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

const ROUTES = [
  "/",
  "/standings",
  "/players",
  "/team/min",
  "/team/bos",
  "/player/anthony-edwards",
  "/player-health",
  "/tools/compare?a=anthony-edwards",
  "/league-leaders",
  "/archive",
  "/pulse",
] as const;

async function settle(page: Page) {
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible({ timeout: 10_000 });
}

async function overflowReport(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const scroller = document.querySelector(".hi-app-scroll");
    const node = scroller instanceof HTMLElement ? scroller : doc;
    return {
      docOverflow: doc.scrollWidth > window.innerWidth + 1,
      pageOverflow: node.scrollWidth > node.clientWidth + 1,
      docSW: doc.scrollWidth,
      inner: window.innerWidth,
    };
  });
}

for (const vp of VIEWPORTS) {
  test.describe(`cutoff audit @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    for (const route of ROUTES) {
      test(`${route} has no horizontal page overflow`, async ({ page }) => {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        await settle(page);
        await page.waitForTimeout(400);
        const report = await overflowReport(page);
        expect(report.docOverflow, `${route} documentElement.scrollWidth ${report.docSW} > ${report.inner}`).toBe(false);
        expect(report.pageOverflow, `${route} scrollport overflows horizontally`).toBe(false);
      });
    }
  });
}

test("/leaders redirects to league leaders", async ({ page }) => {
  await page.goto("/leaders", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/league-leaders/, { timeout: 10_000 });
  await expect(page.getByRole("heading", { name: "League leaders" })).toBeVisible();
});
