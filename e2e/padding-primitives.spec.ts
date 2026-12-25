import { test, expect, type Page } from "@playwright/test";

import { publishedGamePreviews as gamePreviews } from "../client/src/lib/publishedGamePreviews";
import { lineMovementForMatchup } from "../client/src/lib/lineMovement";
import { slateLineHonestyNotice, slateLineMovementSummary } from "../client/src/lib/bettingLineStory";
import { slateHasExternalQuotes } from "../client/src/lib/oddsBooks";
import { slateMarketVsEditorialStats } from "../client/src/lib/editionPredictionStats";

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

test.describe("pill, search, and callout padding", () => {
  test("homepage secondary pills keep horizontal inset at 1440px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const share = page.getByTestId("share-recap").filter({ visible: true }).first();
    await expect(share).toBeVisible();
    const box = await paddingBox(page, share);
    expect(box.paddingLeft).toBeGreaterThanOrEqual(12);
    expect(box.paddingRight).toBeGreaterThanOrEqual(12);
    expect(box.height).toBeGreaterThanOrEqual(44);

    const search = page.getByRole("button", { name: "Search teams, players, editions" });
    await expect(search).toBeVisible();
    const searchBox = await paddingBox(page, search);
    expect(searchBox.paddingLeft).toBeGreaterThanOrEqual(12);
    expect(searchBox.paddingRight).toBeGreaterThanOrEqual(10);

    const kbd = search.locator("kbd");
    await expect(kbd).toBeVisible();
    const kbdBox = await paddingBox(page, kbd);
    expect(kbdBox.paddingLeft).toBeGreaterThanOrEqual(4);
    const overflow = await search.evaluate((node) => {
      const badge = node.querySelector("kbd");
      if (!(badge instanceof HTMLElement)) return true;
      const outer = node.getBoundingClientRect();
      const inner = badge.getBoundingClientRect();
      return inner.right > outer.right - 6 || inner.left < outer.left + 6;
    });
    expect(overflow, "shortcut badge must sit inside the search pill").toBe(false);
  });

  test("homepage share pill keeps inset at 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const share = page.getByTestId("share-recap").filter({ visible: true }).first();
    await expect(share).toBeVisible();
    const box = await paddingBox(page, share);
    expect(box.paddingLeft).toBeGreaterThanOrEqual(12);
    expect(box.paddingRight).toBeGreaterThanOrEqual(12);
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  test("standings East/West pills keep inset at 768px", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/standings", { waitUntil: "domcontentloaded" });
    const east = page.getByRole("link", { name: "East" });
    await expect(east).toBeVisible({ timeout: 15_000 });
    const eastBox = await paddingBox(page, east);
    expect(eastBox.paddingLeft).toBeGreaterThanOrEqual(12);
    expect(eastBox.paddingRight).toBeGreaterThanOrEqual(12);
    expect(eastBox.width).toBeGreaterThan(48);

    const search = page.getByRole("button", { name: "Search teams, players, editions" });
    const searchBox = await paddingBox(page, search);
    expect(searchBox.paddingLeft).toBeGreaterThanOrEqual(12);
    expect(searchBox.paddingRight).toBeGreaterThanOrEqual(10);
  });

  test("betting intel status strip and disclosure callouts keep padding at 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/betting-intel", { waitUntil: "domcontentloaded" });
    const strip = page.getByTestId("betting-status-strip");
    await expect(strip).toBeVisible();
    const stripBox = await paddingBox(page, strip);
    expect(stripBox.paddingLeft).toBeGreaterThanOrEqual(12);
    expect(stripBox.paddingRight).toBeGreaterThanOrEqual(12);
    expect(stripBox.paddingTop).toBeGreaterThanOrEqual(12);
    expect(stripBox.paddingBottom).toBeGreaterThanOrEqual(12);

    await page.getByTestId("betting-lines-disclosure").locator("summary").click();
    const stack = page.locator(".hi-callout-stack");
    await expect(stack).toBeVisible();
    const callouts = stack.locator(".hi-callout");
    await expect(callouts.first()).toBeVisible();
    // The disclaimer is unconditional; the other callouts need comparable
    // lines or evidence of an uncertain market. Never infer these from DOM count.
    const movement = slateLineMovementSummary(gamePreviews, (away, home) => lineMovementForMatchup(away, home));
    const honesty = slateLineHonestyNotice(movement.rows, { hasExternalQuotes: slateHasExternalQuotes(gamePreviews) });
    const alignment = slateMarketVsEditorialStats(gamePreviews);
    const count = 1 + Number(Boolean(honesty)) + Number(movement.comparable > 0) + Number(alignment.comparable > 0);
    await expect(callouts).toHaveCount(count);
    await expect(stack.locator(".hi-callout-danger")).toContainText(/1-800-GAMBLER/);
    await expect(stack.getByTestId("betting-line-honesty-notice")).toHaveCount(honesty ? 1 : 0);
    await expect(stack.locator(".hi-callout-warn")).toHaveCount(movement.comparable > 0 ? 1 : 0);
    await expect(stack.locator(".hi-callout-success")).toHaveCount(alignment.comparable > 0 ? 1 : 0);

    for (let i = 0; i < count; i += 1) {
      const box = await paddingBox(page, callouts.nth(i));
      expect(box.paddingLeft, `callout ${i} left padding`).toBeGreaterThanOrEqual(12);
      expect(box.paddingRight, `callout ${i} right padding`).toBeGreaterThanOrEqual(12);
      expect(box.paddingTop, `callout ${i} top padding`).toBeGreaterThanOrEqual(12);
      expect(box.paddingBottom, `callout ${i} bottom padding`).toBeGreaterThanOrEqual(12);
    }

    const gap = await stack.evaluate((node) => parseFloat(getComputedStyle(node).gap || getComputedStyle(node).rowGap));
    expect(gap).toBeGreaterThanOrEqual(8);

    // The explanatory paragraph also participates in the disclosure's stack.
    // Check each adjacent child's separation, even on a one-callout slate.
    const children = stack.locator(":scope > *");
    const childCount = await children.count();
    expect(childCount).toBeGreaterThanOrEqual(2);
    for (let i = 1; i < childCount; i += 1) {
      const previous = await children.nth(i - 1).boundingBox();
      const next = await children.nth(i).boundingBox();
      expect(previous && next).toBeTruthy();
      expect(next!.y - (previous!.y + previous!.height)).toBeGreaterThanOrEqual(8);
    }
  });
});
