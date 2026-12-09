import { test, expect } from "@playwright/test";

test("На мобильном главная не имеет горизонтальной прокрутки", async ({
  page,
}) => {
  await page.setViewportSize({
    width: 390,
    height: 844,
  });

  await page.goto("/");

  await expect(
    page.getByTestId("home-promo-item").first(),
  ).toBeVisible();

  await expect.poll(() =>
    page.evaluate(() =>
      document.documentElement.scrollWidth,
    ),
  ).toBeLessThanOrEqual(390);
});

test("На мобильном корзина не имеет горизонтальной прокрутки", async ({
  page,
}) => {
  await page.setViewportSize({
    width: 390,
    height: 844,
  });

  await page.goto("/");

  await page.getByTestId("nav-catalog").click();

  await page
    .locator(
      '[data-testid="catalog-item"]:has([data-available="true"])',
    )
    .first()
    .getByTestId("catalog-item-name")
    .click();

  await page.getByTestId("product-add-to-cart").click();

  await page.getByTestId("nav-cart").click();

  await expect(
    page.getByTestId("cart-item").first(),
  ).toBeVisible();

  await expect.poll(() =>
    page.evaluate(() =>
      document.documentElement.scrollWidth,
    ),
  ).toBeLessThanOrEqual(390);
});
