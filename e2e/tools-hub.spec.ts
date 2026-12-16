import { test, expect } from "@playwright/test";

test("tools hub links the season compare and playoff picture", async ({ page }) => {
  await page.goto("/tools", { waitUntil: "domcontentloaded" });
  const hub = page.getByTestId("tools-return");
  await expect(hub.getByRole("link", { name: "Season compare" })).toBeVisible();
  await expect(hub.getByRole("link", { name: "Playoff picture" })).toBeVisible();
  await hub.getByRole("link", { name: "Season compare" }).click();
  await expect(page).toHaveURL(/\/tools\/compare$/);
  await expect(page.getByRole("heading", { name: "Compare players" })).toBeVisible();
  await expect(page.getByText("Pick two players")).toBeVisible();
});

test("a shared compare link asks ESPN and does not invent a line", async ({ page }) => {
  await page.goto("/tools/compare?a=victor-wembanyama&b=nikola-jokic", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Compare players" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Victor Wembanyama" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Nikola Joki/ })).toBeVisible();
  const bars = page.getByTestId("season-compare-bars");
  const missing = page.getByText(/ESPN (did not return a season line|has no regular-season averages)/);
  await expect(bars.or(missing.first())).toBeVisible({ timeout: 20_000 });
});

test("playoff picture explains the method and shows standings or an honest gap", async ({ page }) => {
  await page.goto("/tools/playoff-picture", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { name: "Playoff picture" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "How this picture is built" })).toBeVisible();
  await expect(page.getByText(/not a betting line/i)).toBeVisible();
  const seeds = page.getByRole("heading", { name: "ESPN seeds right now" });
  const gap = page.getByText(/Standings are unavailable|Remaining schedule is unavailable|schedule is incomplete/);
  await expect(seeds.or(gap.first())).toBeVisible({ timeout: 25_000 });
});
