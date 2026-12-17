import { expect, test } from "@playwright/test";

const RECORD = /Desk is \d+-\d+ straight up this season/;
const WAGERING = /spread|ATS|odds|wager|moneyline|\bcover\b|betting/i;

test("the straight-up desk record sits on the phone and desktop calls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const phoneBadge = page.locator("[data-testid=desk-record-badge]:visible").first();
  await expect(phoneBadge).toBeVisible();
  await expect(phoneBadge).toHaveAttribute("href", "/performance");
  await expect(phoneBadge).toContainText(RECORD);
  await expect(phoneBadge).not.toContainText(WAGERING);
  await phoneBadge.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.screenshot({ path: "/opt/cursor/artifacts/desk-record-home-390.png" });

  await page.setViewportSize({ width: 1280, height: 900 });
  const deskBadge = page.locator("[data-testid=desk-record-badge]:visible").first();
  await expect(deskBadge).toBeVisible();
  await expect(deskBadge).toContainText(RECORD);
  await deskBadge.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.screenshot({ path: "/opt/cursor/artifacts/desk-record-home-desktop.png" });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/pick-em", { waitUntil: "domcontentloaded" });
  const pickBadge = page.locator("[data-testid=desk-record-badge]:visible").first();
  await expect(pickBadge).toBeVisible();
  await expect(page.locator("[data-testid=mobile-pickem]:visible")).toContainText(/The desk picked/);
  await expect(pickBadge).toContainText(RECORD);
  await pickBadge.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.screenshot({ path: "/opt/cursor/artifacts/desk-record-pickem-390.png" });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/tonight", { waitUntil: "domcontentloaded" });
  const tonight = page.locator("[data-testid=tonight-game-card]:visible").first();
  await expect(tonight).toBeVisible();
  const tonightBadge = tonight.locator("[data-testid=desk-record-badge]");
  await expect(tonightBadge).toBeVisible();
  await expect(tonightBadge).toContainText(RECORD);
  await expect(tonight.locator("[data-testid=desk-call]")).toContainText(/Desk call · [A-Z]{2,4} wins/);
  await tonightBadge.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.screenshot({ path: "/opt/cursor/artifacts/desk-record-tonight-desktop.png" });

  await tonightBadge.click();
  await expect(page).toHaveURL(/\/performance$/);
  await expect(page.getByRole("heading", { name: "Desk straight-up record" })).toBeVisible();
});
