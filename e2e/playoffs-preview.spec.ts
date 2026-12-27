import { test, expect, type Page } from "@playwright/test";

const VIEWPORTS = [
  { name: "phone-375", width: 375, height: 812 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

async function overflowReport(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const scroller = document.querySelector(".hi-app-scroll");
    const node = scroller instanceof HTMLElement ? scroller : doc;
    const holding = document.querySelector("[data-testid='playoff-holding']");
    const clipped = holding
      ? [...holding.querySelectorAll("h1, h3, h4, a, p, li")].flatMap((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width < 8 || rect.height < 8) return [];
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") return [];
          const overflowX = el.scrollWidth > el.clientWidth + 1;
          const cutRight = rect.right > window.innerWidth + 1;
          const cutLeft = rect.left < -1;
          if (!overflowX && !cutRight && !cutLeft) return [];
          return [(el.textContent || el.tagName).trim().slice(0, 48)];
        })
      : ["missing holding preview"];
    return {
      docOverflow: doc.scrollWidth > window.innerWidth + 1,
      pageOverflow: node.scrollWidth > node.clientWidth + 1,
      docSW: doc.scrollWidth,
      inner: window.innerWidth,
      clipped,
    };
  });
}

for (const vp of VIEWPORTS) {
  test.describe(`playoffs preview @ ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("regular-season preview has no horizontal overflow or cutoff", async ({ page }) => {
      await page.goto("/playoffs", { waitUntil: "domcontentloaded" });
      const holding = page.getByTestId("playoff-holding");
      await expect(holding).toBeVisible({ timeout: 10_000 });
      await expect(page.getByRole("heading", { name: "If the Playoffs Started Today" })).toBeVisible();
      await expect(page.getByText("Loading conference standings")).toHaveCount(0);
      await expect(page.getByTestId("seeding-conference-east")).toBeVisible();
      await expect(page.getByTestId("seeding-conference-west")).toBeVisible();
      await expect(page.getByTestId("seeding-playin-east-7-8")).toBeVisible();
      await expect(page.getByTestId("seeding-playin-west-9-10")).toBeVisible();
      await expect(page.getByRole("link", { name: "See current playoff picture →" })).toBeVisible();

      const picture = holding.getByRole("link", { name: "See current playoff picture →" });
      const standings = holding.getByRole("link", { name: "Standings" });
      await expect(picture).toHaveCSS("min-height", "44px");
      const pictureBox = await picture.boundingBox();
      const standingsBox = await standings.boundingBox();
      expect(pictureBox?.height ?? 0).toBeGreaterThanOrEqual(44);
      expect(standingsBox?.height ?? 0).toBeGreaterThanOrEqual(44);

      const report = await overflowReport(page);
      expect(report.docOverflow, `/playoffs documentElement.scrollWidth ${report.docSW} > ${report.inner}`).toBe(false);
      expect(report.pageOverflow, "/playoffs scrollport overflows horizontally").toBe(false);
      expect(report.clipped, `/playoffs cutoff: ${report.clipped.join(" | ")}`).toEqual([]);
    });
  });
}
