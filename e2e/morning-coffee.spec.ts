import { expect, test } from "@playwright/test";

test("the morning desk leads with the edition and a single score rail", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const phone = page.locator("[data-testid=mobile-home]");
  await expect(phone.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(phone.getByRole("heading", { name: /Last night/ })).toBeVisible();
  await expect(phone.getByRole("heading", { name: /Tonight · \d+/ })).toBeVisible();
  await expect(phone.getByText("Last night in 90 seconds")).toHaveCount(0);
  await expect(phone.getByText("Coming soon", { exact: true })).toHaveCount(0);
  await page.screenshot({ path: "/opt/cursor/artifacts/morning-desk-375.png" });

  await page.setViewportSize({ width: 1440, height: 900 });
  const desk = page.locator("[data-testid=morning-desk]");
  await expect(desk.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(desk.getByTestId("last-night-rail")).toBeVisible();
  await expect(page.getByRole("button", { name: "Search teams, players, editions" })).toBeVisible();
  await page.screenshot({ path: "/opt/cursor/artifacts/morning-desk-1440.png" });
});
