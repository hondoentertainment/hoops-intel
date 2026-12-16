import { expect, test } from "@playwright/test";

test("the coffee recap is on the phone and desktop desks", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const phone = page.locator("[data-testid=morning-coffee]:visible");
  await expect(phone.getByText("Last night in 90 seconds")).toBeVisible();
  await expect(phone.getByText("Coming soon", { exact: true })).toBeVisible();
  await expect(phone.getByText(/does not send or save an address/)).toBeVisible();
  const finalsOrEmpty = phone.getByText(/No finals in this edition\.|Box/);
  await expect(finalsOrEmpty.first()).toBeVisible();
  await phone.getByText("Last night in 90 seconds").evaluate((el) => {
    el.scrollIntoView({ block: "start" });
  });
  await page.screenshot({ path: "/opt/cursor/artifacts/morning-coffee-390.png" });

  await phone.getByLabel("Email address").fill("fan@example.com");
  await phone.getByRole("button", { name: "Get the digest" }).click();
  await expect(phone.getByRole("status")).toHaveText("The morning digest is coming soon.");
  await expect(phone.getByLabel("Email address")).toHaveValue("");
  await phone.getByTestId("recap-share").click();
  await expect(phone.getByText("Link copied.")).toBeVisible();
  await phone.getByText("Tonight", { exact: true }).evaluate((el) => {
    el.scrollIntoView({ block: "start" });
  });
  await page.screenshot({ path: "/opt/cursor/artifacts/morning-coffee-390-tonight.png" });

  await page.setViewportSize({ width: 1280, height: 900 });
  const desk = page.locator("[data-testid=morning-coffee]:visible");
  await expect(desk.getByText("Last night in 90 seconds")).toBeVisible();
  await expect(desk.getByText("Tonight")).toBeVisible();
  await desk.getByText("Last night in 90 seconds").evaluate((el) => {
    el.scrollIntoView({ block: "start" });
  });
  await page.screenshot({ path: "/opt/cursor/artifacts/morning-coffee-desktop.png" });
});
