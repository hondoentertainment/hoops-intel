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

const PLAYER_HEALTH_FIXTURE = {
  updatedAt: "2026-12-20T18:00:00.000Z",
  requestedDate: "20261220",
  slateDate: "20261220",
  slateNotice: null,
  warnings: [],
  summary: {
    totalActive: 4,
    healthy: 2,
    listed: 2,
    out: 1,
    dayToDay: 1,
    statusCounts: { Healthy: 2, Out: 1, "Day-to-Day": 1 },
    injuryTypeCounts: { Knee: 1, Ankle: 1 },
  },
  teams: [
    {
      abbr: "ATL",
      name: "Atlanta Hawks",
      conference: "East",
      availabilityPct: 50,
      healthyCount: 1,
      injuredCount: 1,
      outCount: 1,
      dtdCount: 0,
      activeCount: 2,
    },
    {
      abbr: "BOS",
      name: "Boston Celtics",
      conference: "East",
      availabilityPct: 50,
      healthyCount: 1,
      injuredCount: 1,
      outCount: 0,
      dtdCount: 1,
      activeCount: 2,
    },
  ],
  players: [
    {
      id: "101",
      name: "Trae Young",
      slug: "trae-young",
      teamAbbr: "ATL",
      teamName: "Atlanta Hawks",
      conference: "East",
      position: "G",
      status: "Out",
      injuryType: "Knee",
      shortComment: "Young is out.",
      returnDate: "2026-12-28",
    },
    {
      id: "102",
      name: "Dyson Daniels",
      slug: "dyson-daniels",
      teamAbbr: "ATL",
      teamName: "Atlanta Hawks",
      conference: "East",
      position: "G",
      status: "Healthy",
      injuryType: null,
      shortComment: null,
      returnDate: null,
    },
    {
      id: "202",
      name: "Jayson Tatum",
      slug: "jayson-tatum",
      teamAbbr: "BOS",
      teamName: "Boston Celtics",
      conference: "East",
      position: "G",
      status: "Day-to-Day",
      injuryType: "Ankle",
      shortComment: "Tatum is questionable.",
      returnDate: "2026-12-21",
    },
    {
      id: "203",
      name: "Jaylen Brown",
      slug: "jaylen-brown",
      teamAbbr: "BOS",
      teamName: "Boston Celtics",
      conference: "East",
      position: "G",
      status: "Healthy",
      injuryType: null,
      shortComment: null,
      returnDate: null,
    },
  ],
  games: [
    {
      id: "ATL-BOS-20261220",
      espnId: "401",
      status: "7:00 PM ET",
      tipoff: "2026-12-20T20:00:00.000Z",
      broadcast: "ESPN",
      away: {
        abbr: "ATL",
        name: "Atlanta Hawks",
        conference: "East",
        healthyCount: 1,
        injuredCount: 1,
        outCount: 1,
        dtdCount: 0,
        listedPlayers: [
          {
            id: "101",
            name: "Trae Young",
            slug: "trae-young",
            teamAbbr: "ATL",
            teamName: "Atlanta Hawks",
            conference: "East",
            position: "G",
            status: "Out",
            injuryType: "Knee",
            shortComment: "Young is out.",
            returnDate: "2026-12-28",
          },
        ],
        healthyPlayers: [
          {
            id: "102",
            name: "Dyson Daniels",
            slug: "dyson-daniels",
            teamAbbr: "ATL",
            teamName: "Atlanta Hawks",
            conference: "East",
            position: "G",
            status: "Healthy",
            injuryType: null,
            shortComment: null,
            returnDate: null,
          },
        ],
      },
      home: {
        abbr: "BOS",
        name: "Boston Celtics",
        conference: "East",
        healthyCount: 1,
        injuredCount: 1,
        outCount: 0,
        dtdCount: 1,
        listedPlayers: [
          {
            id: "202",
            name: "Jayson Tatum",
            slug: "jayson-tatum",
            teamAbbr: "BOS",
            teamName: "Boston Celtics",
            conference: "East",
            position: "G",
            status: "Day-to-Day",
            injuryType: "Ankle",
            shortComment: "Tatum is questionable.",
            returnDate: "2026-12-21",
          },
        ],
        healthyPlayers: [
          {
            id: "203",
            name: "Jaylen Brown",
            slug: "jaylen-brown",
            teamAbbr: "BOS",
            teamName: "Boston Celtics",
            conference: "East",
            position: "G",
            status: "Healthy",
            injuryType: null,
            shortComment: null,
            returnDate: null,
          },
        ],
      },
    },
  ],
};

async function stubPlayerHealth(page: Page) {
  await page.route("**/api/player-health**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(PLAYER_HEALTH_FIXTURE),
    });
  });
}

async function paddingBox(page: Page, locator: ReturnType<Page["locator"]>) {
  return locator.evaluate((node) => {
    const cs = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    return {
      paddingLeft: parseFloat(cs.paddingLeft),
      paddingRight: parseFloat(cs.paddingRight),
      paddingTop: parseFloat(cs.paddingTop),
      paddingBottom: parseFloat(cs.paddingBottom),
      width: rect.width,
      height: rect.height,
    };
  });
}

async function visibleBoxes(page: Page, selector: string) {
  return page.locator(selector).evaluateAll((nodes) =>
    nodes
      .map((node) => {
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        return {
          text: (node.textContent || "").trim().slice(0, 32),
          width: rect.width,
          height: rect.height,
          visible: style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0,
        };
      })
      .filter((box) => box.visible),
  );
}

const TOUCH_VIEWPORTS = [
  { name: "phone-375", width: 375, height: 812 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

for (const vp of TOUCH_VIEWPORTS) {
  test.describe(`zero-cutoff guard @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("pills, search, and callouts keep inset padding", async ({ page }) => {
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await settle(page);
      const share = page.getByTestId("share-recap").filter({ visible: true }).first();
      await expect(share).toBeVisible();
      const shareBox = await paddingBox(page, share);
      expect(shareBox.paddingLeft).toBeGreaterThanOrEqual(12);
      expect(shareBox.paddingRight).toBeGreaterThanOrEqual(12);

      if (vp.width >= 768) {
        const search = page.getByRole("button", { name: "Search teams, players, editions" });
        await expect(search).toBeVisible();
        const searchBox = await paddingBox(page, search);
        expect(searchBox.paddingLeft).toBeGreaterThanOrEqual(12);
        expect(searchBox.paddingRight).toBeGreaterThanOrEqual(10);
      }

      await page.goto("/standings", { waitUntil: "domcontentloaded" });
      await settle(page);
      if (vp.width >= 768) {
        const east = page.getByRole("link", { name: "East" });
        await expect(east).toBeVisible({ timeout: 15_000 });
        const eastBox = await paddingBox(page, east);
        expect(eastBox.paddingLeft).toBeGreaterThanOrEqual(12);
        expect(eastBox.paddingRight).toBeGreaterThanOrEqual(12);
      }

      await stubPlayerHealth(page);
      await page.goto("/player-health", { waitUntil: "domcontentloaded" });
      await settle(page);
      const healthSearch = page.getByPlaceholder("Search team or player");
      await expect(healthSearch).toBeVisible({ timeout: 15_000 });
      const healthSearchBox = await paddingBox(page, healthSearch);
      expect(healthSearchBox.paddingLeft).toBeGreaterThanOrEqual(12);
      expect(healthSearchBox.paddingRight).toBeGreaterThanOrEqual(12);

      await page.goto("/betting-intel", { waitUntil: "domcontentloaded" });
      await settle(page);
      const strip = page.getByTestId("betting-status-strip");
      await expect(strip).toBeVisible();
      const stripBox = await paddingBox(page, strip);
      expect(stripBox.paddingLeft).toBeGreaterThanOrEqual(12);
      expect(stripBox.paddingRight).toBeGreaterThanOrEqual(12);
      expect(stripBox.paddingTop).toBeGreaterThanOrEqual(12);
      expect(stripBox.paddingBottom).toBeGreaterThanOrEqual(12);
    });

    test("player-health team chips meet the 44px floor", async ({ page }) => {
      await stubPlayerHealth(page);
      await page.goto("/player-health", { waitUntil: "domcontentloaded" });
      await settle(page);
      const chips = page.getByTestId("player-health-team-chip");
      await expect(chips.first()).toBeVisible({ timeout: 15_000 });
      const boxes = await visibleBoxes(page, "[data-testid='player-health-team-chip']");
      expect(boxes.length, "expected visible team chips on /player-health").toBeGreaterThan(0);
      for (const box of boxes) {
        expect(box.width, `${box.text} chip width`).toBeGreaterThanOrEqual(44);
        expect(box.height, `${box.text} chip height`).toBeGreaterThanOrEqual(44);
      }
      const overflow = await overflowReport(page);
      expect(overflow.docOverflow).toBe(false);
      expect(overflow.pageOverflow).toBe(false);
    });

    test("standings sort headers meet the 44px floor", async ({ page }) => {
      await page.goto("/standings", { waitUntil: "domcontentloaded" });
      await settle(page);
      if (vp.width < 768) {
        await expect(page.getByTestId("mobile-standings")).toBeVisible({ timeout: 15_000 });
        return;
      }
      await expect(page.getByTestId("standings-table").first()).toBeVisible({ timeout: 15_000 });
      const headers = await visibleBoxes(page, "[data-testid='standings-table'] thead button");
      expect(headers.length, "expected visible standings sort headers").toBeGreaterThan(0);
      for (const box of headers) {
        expect(box.width, `${box.text} sort header width`).toBeGreaterThanOrEqual(44);
        expect(box.height, `${box.text} sort header height`).toBeGreaterThanOrEqual(44);
      }
      const gb = headers.filter((box) => box.text.startsWith("GB"));
      expect(gb.length).toBeGreaterThan(0);
      const overflow = await overflowReport(page);
      expect(overflow.docOverflow).toBe(false);
      expect(overflow.pageOverflow).toBe(false);
    });

    test("visible masthead wordmark keeps a 44px hit area", async ({ page }) => {
      await page.goto("/standings", { waitUntil: "domcontentloaded" });
      await settle(page);
      const marks = await visibleBoxes(page, "a.hi-masthead-word, [data-testid='site-logo'], [data-testid='site-logo-desktop']");
      expect(marks.length).toBeGreaterThan(0);
      for (const box of marks) {
        expect(box.height, `${box.text} masthead height`).toBeGreaterThanOrEqual(44);
        expect(box.width, `${box.text} masthead width`).toBeGreaterThanOrEqual(44);
      }
    });
  });
}

const TABBAR_ROUTES = [
  "/",
  "/standings",
  "/players",
  "/team/min",
  "/player/anthony-edwards",
  "/betting-intel",
  "/player-health",
] as const;

test.describe("mobile tab-bar overlap guard @ 375px", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const route of TABBAR_ROUTES) {
    test(`${route} keeps controls clear of the tab bar`, async ({ page }) => {
      if (route === "/player-health") await stubPlayerHealth(page);
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await settle(page);
      await page.waitForTimeout(400);

      const report = await page.evaluate(() => {
        const nav = document.querySelector(".mobile-bottom-nav");
        const scroller = document.querySelector(".hi-app-scroll");
        if (!(nav instanceof HTMLElement)) {
          return { missingNav: true, scrollportOverlap: true, sliced: [] as string[], overflow: false, headingClear: false };
        }
        const navBox = nav.getBoundingClientRect();
        const scrollBox = scroller?.getBoundingClientRect();
        const floor = Math.min(navBox.top, scrollBox?.bottom ?? navBox.top);
        const shown = (el: Element) => {
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") return false;
          const rect = el.getBoundingClientRect();
          return rect.width >= 8 && rect.height >= 8;
        };
        const sliced = [...document.querySelectorAll("main a, main button, h1")]
          .filter((el) => shown(el) && !nav.contains(el))
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            const visibleTop = Math.max(rect.top, scrollBox?.top ?? 0);
            const visibleBottom = Math.min(rect.bottom, floor);
            const visibleHeight = visibleBottom - visibleTop;
            // Rows that only peek into the fold are still scrolling into view.
            // Flag a control when most of it is on screen and the tab bar still cuts it.
            if (visibleHeight < Math.min(24, rect.height * 0.5)) return false;
            return rect.top < floor - 1 && rect.bottom > floor + 8;
          })
          .map((el) => (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40));
        const heading = document.querySelector("h1");
        const headingBox = heading?.getBoundingClientRect();
        return {
          missingNav: false,
          scrollportOverlap: Boolean(scrollBox && scrollBox.bottom > navBox.top + 1),
          sliced,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          headingClear: Boolean(headingBox && headingBox.bottom <= floor - 4),
        };
      });

      expect(report.missingNav, `${route} missing mobile tab bar`).toBe(false);
      expect(report.scrollportOverlap, `${route} scrollport overlaps the tab bar`).toBe(false);
      expect(report.headingClear, `${route} h1 is sliced by the tab bar`).toBe(true);
      expect(report.sliced, `${route} mid-control slice under tab bar: ${report.sliced.join(" | ")}`).toEqual([]);
      expect(report.overflow, `${route} horizontal overflow`).toBe(false);

      if (route === "/player-health") {
        const today = page.getByRole("button", { name: "Today" });
        const tomorrow = page.getByRole("button", { name: "Tomorrow" });
        await expect(today).toBeVisible();
        await expect(tomorrow).toBeVisible();
        const floor = await page.evaluate(() => {
          const nav = document.querySelector(".mobile-bottom-nav");
          const scroller = document.querySelector(".hi-app-scroll");
          return Math.min(nav?.getBoundingClientRect().top ?? window.innerHeight, scroller?.getBoundingClientRect().bottom ?? window.innerHeight);
        });
        for (const control of [today, tomorrow]) {
          const box = await control.boundingBox();
          expect(box).toBeTruthy();
          expect(box!.height).toBeGreaterThanOrEqual(44);
          expect(box!.y + box!.height, "player-health date controls must finish above the tab bar").toBeLessThanOrEqual(floor - 4);
        }
      }

      await page.evaluate(() => {
        const scroller = document.querySelector(".hi-app-scroll");
        if (scroller) scroller.scrollTop = scroller.scrollHeight;
        else window.scrollTo(0, document.documentElement.scrollHeight);
      });
      await page.waitForTimeout(150);

      const end = await page.evaluate(() => {
        const nav = document.querySelector(".mobile-bottom-nav");
        const scroller = document.querySelector(".hi-app-scroll");
        const navTop = nav?.getBoundingClientRect().top ?? window.innerHeight;
        const floor = Math.min(navTop, scroller?.getBoundingClientRect().bottom ?? navTop);
        const last = [...document.querySelectorAll("footer, [data-ask-inflow-cta], [data-mobile-desk-end]")]
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          })
          .at(-1);
        return {
          floor,
          lastBottom: last?.getBoundingClientRect().bottom ?? 0,
        };
      });
      expect(end.lastBottom, `${route} last content under tab bar`).toBeLessThanOrEqual(end.floor + 1);
    });
  }
});
