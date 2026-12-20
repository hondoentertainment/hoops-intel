import { test, expect, type Page } from "@playwright/test";

function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

test("playoff picture and league leaders render an ESPN board or an honest hold", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/tools/playoff-picture", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1").filter({ visible: true }).first()).toContainText(/Playoff picture/i);
  await expect(
    page.getByText(/ESPN|Eastern Conference|Series on the board/).first(),
  ).toBeVisible({ timeout: 15_000 });

  await page.goto("/league-leaders", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1").filter({ visible: true }).first()).toContainText(/League leaders/i);
  const related = page.getByRole("navigation", { name: "Related indexes" });
  await expect(related.getByRole("link", { name: "Playoff picture" })).toBeVisible();
  await expect(related.getByRole("link", { name: "Full standings" })).toBeVisible();
  await expect(related.getByRole("link", { name: "Player directory" })).toBeVisible();
  await expect(related.getByRole("link", { name: "Award races" })).toBeVisible();
  await expect(related.getByRole("link", { name: "Season compare" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();
  const pointsBoard = page.getByRole("heading", { name: "Points per game" });
  const hold = page.getByText("ESPN did not return a qualified leader list");
  await expect(pointsBoard.or(hold)).toBeVisible({ timeout: 15_000 });
  if (await pointsBoard.count()) {
    await expect(page.getByRole("navigation", { name: "Jump to category" }).getByRole("link", { name: "Assists" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Show top 25" })).toBeVisible();
    await page.getByRole("button", { name: "Show top 25" }).click();
    await expect(page.getByRole("button", { name: "Show top 10" })).toBeVisible();
  }
  expect(errors, errors.join("\n")).toEqual([]);
});

test("widgets page offers a copyable embed and keeps the attribution link", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/widgets", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Copy embed" }).first()).toBeVisible();
  await expect(page.getByText("https://hoopsintel.net/embed.js").first()).toBeVisible();
  await expect(page.getByText('href="https://hoopsintel.net"').first()).toBeVisible();
  expect(errors, errors.join("\n")).toEqual([]);
});
