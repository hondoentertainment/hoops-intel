import { test, expect, type Page } from "@playwright/test";

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const scroller = document.querySelector(".hi-app-scroll");
    const node = scroller ?? document.documentElement;
    return node.scrollWidth > node.clientWidth + 1 || document.documentElement.scrollWidth > window.innerWidth + 1;
  });
  expect(overflow, "Pro layout overflows horizontally").toBe(false);
}

test.describe("Pro checkout first paint", () => {
  test("desktop /pro shows pricing and the coming-soon fallback without checking copy", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/pro", { waitUntil: "domcontentloaded" });
    const desktop = page.getByTestId("desktop-pro");
    await expect(desktop.getByText("$5/month")).toBeVisible();
    await expect(desktop.getByText("$40/year")).toBeVisible();
    await expect(page.getByText(/Checking checkout/)).toHaveCount(0);
    await expect(desktop.getByTestId("pro-checkout-unavailable").or(desktop.getByRole("button", { name: "GO PRO MONTH" }))).toBeVisible();
    await noHorizontalOverflow(page);
  });

  test("tablet /pro keeps pricing visible at 768px", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/pro", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("$5/month").filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText("$40/year").filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText(/Checking checkout/)).toHaveCount(0);
    await noHorizontalOverflow(page);
  });

  test("phone /pro shows pricing and a usable fallback CTA at 375px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/pro", { waitUntil: "domcontentloaded" });
    const paywall = page.getByTestId("mobile-pro");
    await expect(paywall).toBeVisible();
    await expect(paywall.getByText("$5/month")).toBeVisible();
    await expect(paywall.getByText("$40/year")).toBeVisible();
    await expect(page.getByText(/Checking checkout/)).toHaveCount(0);
    const cta = paywall.getByRole("button", { name: /Create an account|Go to account|Go Pro|Manage billing/ });
    await expect(cta).toBeVisible();
    const box = await cta.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await noHorizontalOverflow(page);
  });
});
