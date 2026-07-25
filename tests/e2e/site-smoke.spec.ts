import { expect, test } from "@playwright/test";

test("hydrates the prerendered app and performs a calculation", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.locator("#root")).toHaveAttribute(
    "data-app-hydrated",
    "true",
  );

  const consentDialog = page.getByRole("dialog", {
    name: "Your privacy choices",
  });
  await expect(consentDialog).toBeVisible();
  await page.getByRole("button", { name: "Reject", exact: true }).click();
  await expect(consentDialog).toBeHidden();

  await page.getByRole("button", { name: "C", exact: true }).click();
  await page.getByRole("button", { name: "7", exact: true }).click();
  await page.getByRole("button", { name: "×", exact: true }).click();
  await page.getByRole("button", { name: "8", exact: true }).click();
  await page.getByRole("button", { name: "=", exact: true }).click();

  await expect(page.getByTestId("basic-calculator-display")).toHaveText("56");
});

test("serves a canonical route directly without a trailing-slash redirect", async ({
  page,
}) => {
  const response = await page.goto("/basic");

  expect(response?.status()).toBe(200);
  expect(page.url()).toBe("http://127.0.0.1:4173/basic");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://calculatorapps.net/basic",
  );
  await expect(page.locator("#root")).toHaveAttribute(
    "data-app-hydrated",
    "true",
  );
});

test("fits the homepage at a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));

  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
});

test("removes caches created by the legacy service worker", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
    await caches.open("onecalc-cache-v1");
  });

  await page.reload();

  await expect
    .poll(() =>
      page.evaluate(async () => {
        const cacheNames = await caches.keys();
        return cacheNames.includes("onecalc-cache-v1");
      }),
    )
    .toBe(false);
});
