import { test, expect, type Page } from "@playwright/test";

// Phone layouts for Team, Pick 'Em, and Pro. Assertions stay structural so a
// morning edition commit cannot fail the suite by changing a final or a tip time.

test.use({ viewport: { width: 390, height: 844 } });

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
  expect(overflow, "phone layout overflows horizontally").toBe(false);
}

test("Team page at 390px uses the phone profile", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/standings", { waitUntil: "domcontentloaded" });
  const teamLink = page.locator('a[href^="/team/"]').first();
  const href = await teamLink.getAttribute("href");
  expect(href).toBeTruthy();
  await page.goto(href!, { waitUntil: "domcontentloaded" });

  const profile = page.getByTestId("mobile-team");
  await expect(profile).toBeVisible();
  await expect(profile.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(profile.getByRole("link", { name: "Standings" }).first()).toBeVisible();
  const overview = profile.getByRole("tab", { name: "Overview" });
  await expect(overview).toHaveAttribute("aria-selected", "true");
  const tabBox = await overview.boundingBox();
  expect(tabBox?.height ?? 0).toBeGreaterThanOrEqual(44);

  await profile.getByRole("tab", { name: "Schedule" }).click();
  await expect(profile.getByRole("tab", { name: "Schedule" })).toHaveAttribute("aria-selected", "true");
  await profile.getByRole("tab", { name: /Editions/ }).click();
  await expect(profile.getByRole("tab", { name: /Editions/ })).toHaveAttribute("aria-selected", "true");
  await noHorizontalOverflow(page);

  const missing = await page.goto("/team/not-a-team", { waitUntil: "domcontentloaded" });
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404 — Page not found" })).toBeVisible();
  expect(errors, `uncaught page errors:\n${errors.join("\n")}`).toHaveLength(0);
});

test("Pick 'Em at 390px uses the phone board", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/pick-em", { waitUntil: "domcontentloaded" });
  const board = page.getByTestId("mobile-pickem");
  await expect(board).toBeVisible();
  const heading = board.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible();
  const title = (await heading.textContent()) ?? "";
  expect(title === "Pick tonight’s winners" || title === "Board closed").toBe(true);

  const cards = page.getByTestId("mobile-pick-card");
  if (title === "Pick tonight’s winners") {
    await expect(cards.first()).toBeVisible();
    const pick = cards.first().getByRole("button").first();
    const box = await pick.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await pick.click();
    await expect(page.getByTestId("mobile-pick-lock")).toContainText(/of \d+ picked/);
    await expect(page.getByRole("button", { name: "Lock picks" })).toBeVisible();
  } else {
    await expect(board.getByText(/Nothing on tonight/)).toBeVisible();
    await expect(cards).toHaveCount(0);
  }

  await noHorizontalOverflow(page);
  expect(errors, `uncaught page errors:\n${errors.join("\n")}`).toHaveLength(0);
});

test("Pro at 390px uses the phone paywall", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/pro", { waitUntil: "domcontentloaded" });
  const paywall = page.getByTestId("mobile-pro");
  await expect(paywall).toBeVisible();
  await expect(paywall.getByRole("heading", { name: /Sharper basketball/ })).toBeVisible();
  await expect(paywall.getByRole("link", { name: "More" })).toBeVisible();
  await expect(paywall.getByText("$40/year")).toBeVisible();
  await expect(paywall.getByText("$5/month")).toBeVisible();
  await expect(paywall.getByText(/Checking checkout/)).toHaveCount(0);
  const account = paywall.getByRole("link", { name: /Explore the free Pulse Index|Create an account|Go to account/ }).or(
    paywall.getByRole("button", { name: /Create an account|Go to account|Go Pro|Manage billing/ }),
  );
  await expect(account).toBeVisible();
  const box = await account.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  await expect(paywall.getByText("Full Pulse Index + rationales")).toBeVisible();
  await noHorizontalOverflow(page);
  expect(errors, `uncaught page errors:\n${errors.join("\n")}`).toHaveLength(0);
});
