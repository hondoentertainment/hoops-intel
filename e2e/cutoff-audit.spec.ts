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

// PR #650 fixed two cascade regressions that horizontal-overflow checks alone
// cannot catch. Exercise both sides of the 768px scroll-owner breakpoint.
const LAYOUT_VIEWPORTS = [
  ...VIEWPORTS,
  { name: "mobile-edge-767", width: 767, height: 1024 },
] as const;

const WIDTH_LIMITS = [
  { route: "/standings", heading: /^Standings$/, maxWidth: 1200 },
  { route: "/account", heading: /^Sign in to manage your desk$/, maxWidth: 896 },
  { route: "/watch-guide", heading: /watch guide/i, maxWidth: 768 },
] as const;

for (const vp of LAYOUT_VIEWPORTS) {
  test.describe(`layout regression @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("site masthead stays pinned while the page scrolls", async ({ page }) => {
      // Archive has a long, bundled edition list even without live NBA data.
      await page.goto("/archive", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Archive", level: 1 })).toBeVisible();
      const masthead = page.getByRole("banner");
      await expect(masthead).toBeVisible();
      await expect(masthead).toHaveCSS("position", "sticky");

      // Phones scroll the route box; tablets and desktops scroll the document.
      // Choose the expected owner by breakpoint, not by the current overflow CSS
      // (otherwise a broken stylesheet could silently change the test target).
      const mobile = vp.width < 768;
      const scroller = page.locator(".hi-app-scroll");
      await expect(scroller).toBeVisible();
      const initial = await masthead.boundingBox();
      expect(initial, "masthead has no initial bounds").not.toBeNull();
      const firstOffset = Math.ceil(Math.max(0, initial!.y) + initial!.height) + 200;
      const readScroll = () =>
        mobile ? scroller.evaluate((node) => node.scrollTop) : page.evaluate(() => window.scrollY);

      for (const offset of [firstOffset, firstOffset + 200]) {
        if (mobile) {
          await scroller.evaluate((node, top) => node.scrollTo({ top, behavior: "instant" }), offset);
        } else {
          await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), offset);
        }
        // Prove the page really moved, so top:0 cannot pass on a non-scrolling page.
        await expect.poll(readScroll, { message: "expected scroll owner did not move" }).toBeGreaterThanOrEqual(offset - 1);
        await expect.poll(
          () => masthead.evaluate((node) => Math.abs(node.getBoundingClientRect().top)),
          { message: `masthead must stay at viewport top after scrolling to ${offset}px` },
        ).toBeLessThanOrEqual(1);
        await expect(masthead).toBeInViewport({ ratio: 0.99 });
      }
    });

    for (const { route, heading, maxWidth } of WIDTH_LIMITS) {
      test(`${route} main honors its ${maxWidth}px width cap`, async ({ page }) => {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const main = page.getByRole("main");
        await expect(main.getByRole("heading", { name: heading, level: 1 })).toBeVisible();

        // Check the resolved cascade as well as the actual border-box width.
        // The old unlayered main { max-width: 100% } defeats Tailwind even
        // when a narrow viewport happens to fit under the intended limit.
        await expect(main).toHaveCSS("max-width", `${maxWidth}px`);
        await expect.poll(
          () => main.evaluate((node, cap) => {
            const availableWidth = node.parentElement!.clientWidth;
            const expectedWidth = Math.min(availableWidth, cap);
            return Math.abs(node.getBoundingClientRect().width - expectedWidth);
          }, maxWidth),
          { message: `${route} main must fill available width up to ${maxWidth}px (1px rounding tolerance)` },
        ).toBeLessThanOrEqual(1);
      });
    }
  });
}
