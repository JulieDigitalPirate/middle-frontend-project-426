
import { test, expect } from "@playwright/test";

test("Главная показывает промо-блоки", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1 }),
  ).toBeVisible();

  await expect(
    page.getByTestId("home-promo"),
  ).toBeVisible();

  await expect.poll(async () => {
    return page.getByTestId("home-promo-item").count();
  }).toBeGreaterThanOrEqual(2);
});

test("Промо-блок открывает страницу товара", async ({ page }) => {
  await page.goto("/");

  const promo = page.getByTestId("home-promo-item").first();

  await expect(promo).toBeVisible();

  const href = await promo.getAttribute("href");

  expect(href).toMatch(/^\/products\/\d+$/);

  const response = await page.request.get(
    `/api${href}`,
  );

  expect(response.ok()).toBe(true);

  const product = await response.json();

  await promo.click();

  await expect(page).toHaveURL(new RegExp(`${href}$`));

  await expect(
    page.getByRole("heading", { level: 1 }),
  ).toHaveText(product.name);
});

test("Из главной можно перейти в каталог", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("nav-catalog").click();

  await expect(page).toHaveURL(/\/catalog$/);

  await expect(
    page.getByTestId("catalog-item").first(),
  ).toBeVisible();
});

test("Главная работает без промо-блоков", async ({ page }) => {
  await page.route("**/api/promos", async (route) => {
    await route.fulfill({
      json: [],
    });
  });

  await page.goto("/");

  await expect(
    page.getByText("Сейчас нет специальных предложений"),
  ).toBeVisible();

  await expect(
    page.getByTestId("home-promo-item"),
  ).toHaveCount(0);

  await page.getByTestId("nav-catalog").click();

  await expect(
    page.getByTestId("catalog-item").first(),
  ).toBeVisible();
});

test("Промо-блоки рекламируют разные доступные товары", async ({
  request,
}) => {
  const response = await request.get("/api/promos");

  expect(response.ok()).toBe(true);

  const promos = await response.json();

  expect(promos.length).toBeGreaterThanOrEqual(2);

  const productIds = promos.map(
    (promo: { product: { id: number } }) => promo.product.id,
  );

  expect(new Set(productIds).size).toBe(promos.length);

  for (const promo of promos) {
    expect(promo.product.available).toBe(true);
    expect(promo.product.stock).toBeGreaterThan(0);
  }
});
