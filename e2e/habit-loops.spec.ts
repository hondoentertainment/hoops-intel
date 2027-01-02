import { test, expect, type Page } from "@playwright/test";

function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  return errors;
}

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const scroller = document.querySelector(".hi-app-scroll");
    const node = scroller ?? document.documentElement;
    return node.scrollWidth > node.clientWidth + 1;
  });
  expect(overflow, "layout overflows horizontally").toBe(false);
}

test("trivia streak desk answers today's question once", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/trivia", { waitUntil: "domcontentloaded" });
  const streak = page.getByTestId("trivia-streak");
  await expect(streak).toBeVisible();
  await expect(streak.getByRole("heading", { name: /streak/i })).toBeVisible();
  const option = page.getByRole("button", { name: /^A\b/ });
  const box = await option.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  const lock = await page.getByText("One answer. It locks for this question.").boundingBox();
  const sync = await page.getByTestId("trivia-sync-status").boundingBox();
  expect(sync!.y).toBeGreaterThan(lock!.y);
  await option.click();
  await expect(page.getByRole("status")).toBeVisible();
  await expect(option).toBeDisabled();
  await noHorizontalOverflow(page);
  expect(errors, `uncaught page errors:\n${errors.join("\n")}`).toHaveLength(0);
});

test("pick em friends league lives on the phone board", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pick-em", { waitUntil: "domcontentloaded" });
  const league = page.getByTestId("friends-league");
  await league.scrollIntoViewIfNeeded();
  await expect(league.getByRole("heading", { name: "Private league" })).toBeVisible();
  await league.getByLabel("League name").fill("Tuesday desk");
  await league.getByLabel("Your name").fill("Ada");
  await league.getByRole("button", { name: "Start league" }).click();
  await expect(league.getByRole("heading", { name: "Tuesday desk" })).toBeVisible();
  await expect(league.getByTestId("friends-league-empty")).toBeVisible();
  const start = league.getByRole("button", { name: "Copy invite" });
  const box = await start.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  await noHorizontalOverflow(page);
  expect(errors, `uncaught page errors:\n${errors.join("\n")}`).toHaveLength(0);
});
