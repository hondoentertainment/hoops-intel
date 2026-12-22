import { test, expect, type Page } from "@playwright/test";

async function settle(page: Page) {
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible({ timeout: 10_000 });
}

async function chromeFloor(page: Page) {
  return page.evaluate(() => {
    const scroller = document.querySelector(".hi-app-scroll");
    const nav = document.querySelector(".mobile-bottom-nav");
    const scrollerBottom = scroller?.getBoundingClientRect().bottom ?? window.innerHeight;
    const navTop = nav?.getBoundingClientRect().top ?? window.innerHeight;
    return Math.min(scrollerBottom, navTop);
  });
}

test("team hub mobile keeps one swipe cue and finishes the action bar above the tab bar", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/team/min", { waitUntil: "domcontentloaded" });
  await settle(page);
  await expect(page.getByTestId("team-hub-header").filter({ visible: true })).toBeVisible({ timeout: 15_000 });

  await expect(page.getByText("Swipe for the rest of the slate")).toHaveCount(0);
  await expect(page.getByText("Swipe →").filter({ visible: true })).toHaveCount(1);

  const floor = await chromeFloor(page);
  const header = page.getByTestId("team-hub-header").filter({ visible: true });
  const action = page.getByTestId("team-hub-action-bar").filter({ visible: true });
  const headerBox = await header.boundingBox();
  const actionBox = await action.boundingBox();
  expect(headerBox && actionBox).toBeTruthy();
  expect(headerBox!.y + headerBox!.height).toBeLessThanOrEqual(floor - 4);
  expect(actionBox!.y + actionBox!.height).toBeLessThanOrEqual(floor - 4);

  const follow = page.getByRole("button", { name: /Follow MIN|Unfollow MIN/ }).filter({ visible: true });
  const more = page.getByRole("button", { name: "More ▾" }).filter({ visible: true });
  await expect(follow).toBeVisible();
  await expect(more).toBeVisible();
  const followBox = await follow.boundingBox();
  const moreBox = await more.boundingBox();
  expect(followBox && moreBox).toBeTruthy();
  expect(followBox!.y + followBox!.height).toBeLessThanOrEqual(floor - 4);
  expect(moreBox!.y + moreBox!.height).toBeLessThanOrEqual(floor - 4);
  expect(followBox!.height).toBeGreaterThanOrEqual(44);
  expect(moreBox!.height).toBeGreaterThanOrEqual(44);

  const desk = page.getByRole("heading", { name: "Desk take" }).filter({ visible: true }).first();
  await expect(desk).toBeVisible();
  const deskBox = await desk.boundingBox();
  expect(deskBox).toBeTruthy();
  expect(deskBox!.y + deskBox!.height).toBeLessThanOrEqual(floor - 4);

  await more.click();
  await expect(page.getByRole("menuitem", { name: "Subscribe .ics" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Season compare" })).toBeVisible();
});

test("team hub More menu stays inside the mobile scrollport after scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/team/min", { waitUntil: "domcontentloaded" });
  await settle(page);

  await page.evaluate(() => {
    const scroller = document.querySelector(".hi-app-scroll");
    const more = [...document.querySelectorAll("[data-testid='team-hub-more'] button")].find(
      (button) => button.getBoundingClientRect().height > 0,
    );
    if (!(scroller instanceof HTMLElement) || !(more instanceof HTMLElement)) return;
    scroller.scrollTop += more.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 8;
  });

  const more = page.getByRole("button", { name: "More ▾" }).filter({ visible: true });
  await more.click();
  const subscribe = page.getByRole("menuitem", { name: "Subscribe .ics" });
  await expect(subscribe).toBeVisible();

  const floor = await chromeFloor(page);
  const scrollerTop = await page.evaluate(() => document.querySelector(".hi-app-scroll")?.getBoundingClientRect().top ?? 0);
  for (const name of ["Subscribe .ics", "Download .ics", "Season compare", "RSS feed"]) {
    const item = page.getByRole("menuitem", { name });
    await expect(item).toBeVisible();
    const box = await item.boundingBox();
    expect(box, `${name} missing box`).toBeTruthy();
    expect(box!.y, `${name} clipped above the scrollport`).toBeGreaterThanOrEqual(scrollerTop - 1);
    expect(box!.y + box!.height, `${name} clipped below the scrollport`).toBeLessThanOrEqual(floor + 1);
  }
});

test("player hub mobile restores availability card padding and clears the desk-take sliver", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/player/anthony-edwards", { waitUntil: "domcontentloaded" });
  await settle(page);

  const card = page.locator("[data-testid='player-thin-state'] .hi-empty-card").filter({ visible: true }).first();
  await expect(card).toBeVisible({ timeout: 15_000 });
  const pad = await card.evaluate((node) => {
    const cs = getComputedStyle(node);
    return {
      top: parseFloat(cs.paddingTop),
      bottom: parseFloat(cs.paddingBottom),
      left: parseFloat(cs.paddingLeft),
      right: parseFloat(cs.paddingRight),
    };
  });
  expect(pad.top).toBeGreaterThanOrEqual(12);
  expect(pad.bottom).toBeGreaterThanOrEqual(12);
  expect(pad.left).toBeGreaterThanOrEqual(12);
  expect(pad.right).toBeGreaterThanOrEqual(12);

  const next = page.getByTestId("player-thin-next").filter({ visible: true }).first();
  await expect(next).toBeAttached();
  const cardBox = await card.boundingBox();
  const nextBox = await next.boundingBox();
  expect(cardBox && nextBox).toBeTruthy();
  expect(nextBox!.y - (cardBox!.y + cardBox!.height)).toBeGreaterThanOrEqual(8);

  const floor = await chromeFloor(page);
  expect(cardBox!.y + cardBox!.height).toBeLessThanOrEqual(floor - 4);

  const desk = page.getByTestId("player-desk-take-phone").filter({ visible: true });
  if (await desk.count()) {
    const deskBox = await desk.boundingBox();
    expect(deskBox).toBeTruthy();
    const fullyBelow = deskBox!.y >= floor - 1;
    const heading = desk.getByRole("heading", { name: "Desk take" });
    const headingBox = await heading.boundingBox();
    const headingClear = Boolean(headingBox && headingBox.y + headingBox.height <= floor - 4);
    expect(fullyBelow || headingClear, "desk take must not leave a sliced sliver above the tab bar").toBe(true);
  }
});

test("player hub desktop keeps the desk take heading fully in the first viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/player/anthony-edwards", { waitUntil: "domcontentloaded" });
  await settle(page);
  const heading = page.getByRole("heading", { name: "Desk take" }).filter({ visible: true }).first();
  await expect(heading).toBeVisible({ timeout: 15_000 });
  const box = await heading.boundingBox();
  expect(box).toBeTruthy();
  expect(box!.y + box!.height).toBeLessThan(900);
});
