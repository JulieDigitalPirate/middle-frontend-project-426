import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

async function openAvailableProduct(page: Page) {
  const response = await page.request.get(
    "/api/products?available=true",
  );

  expect(response.ok()).toBeTruthy();

  const data = await response.json();
  const product = data.items[0];

  await page.goto(`/products/${product.id}`);

  await expect(
    page.getByTestId("product-name"),
  ).toHaveText(product.name);

  return product;
}

async function addProduct(page: Page) {
  const product = await openAvailableProduct(page);

  await page
    .getByTestId("product-add-to-cart")
    .click();

  await expect(
    page.getByTestId("nav-cart"),
  ).toContainText("(1)");

  await page.getByTestId("nav-cart").click();

  await expect(
    page.getByTestId("cart-item"),
  ).toHaveCount(1);

  return product;
}

test("Карточка товара показывает основные данные", async ({
  page,
}) => {
  const product = await openAvailableProduct(page);

  await expect(
    page.getByTestId("product-name"),
  ).toHaveText(product.name);

  await expect(
    page.getByTestId("product-price"),
  ).toContainText(
    product.price.toLocaleString("ru-RU"),
  );

  await expect(
    page.getByTestId("product-description"),
  ).toHaveText(product.description);
});

test("Товар добавляется в корзину", async ({ page }) => {
  const product = await addProduct(page);

  await expect(
    page.getByTestId("cart-item"),
  ).toContainText(product.name);

  await expect(
    page.getByTestId("cart-item-qty"),
  ).toHaveValue("1");
});

test("Изменение количества пересчитывает сумму", async ({
  page,
}) => {
  const response = await page.request.get(
    "/api/products?available=true&pageSize=50",
  );

  expect(response.ok()).toBeTruthy();

  const data = await response.json();

  const product = data.items.find(
    (item: { stock: number }) => item.stock >= 2,
  );

  expect(product).toBeTruthy();

  await page.goto(`/products/${product.id}`);

  await page
    .getByTestId("product-add-to-cart")
    .click();

  await page.getByTestId("nav-cart").click();

  await page
    .getByTestId("cart-item-qty")
    .fill("2");

  await expect(
    page.getByTestId("cart-total"),
  ).toContainText(
    (product.price * 2).toLocaleString("ru-RU"),
  );

  await expect(
    page.getByTestId("nav-cart"),
  ).toContainText("(2)");
});

test("Позиция удаляется из корзины", async ({ page }) => {
  await addProduct(page);

  await page
    .getByTestId("cart-item-remove")
    .click();

  await expect(
    page.getByTestId("cart-item"),
  ).toHaveCount(0);

  await expect(
    page.getByTestId("cart-empty"),
  ).toBeVisible();
});

test("Корзина сохраняется после перезагрузки", async ({
  page,
}) => {
  const product = await addProduct(page);

  await page.reload();

  await expect(
    page.getByTestId("cart-item"),
  ).toContainText(product.name);

  await expect(
    page.getByTestId("cart-item-qty"),
  ).toHaveValue("1");

  await expect(
    page.getByTestId("nav-cart"),
  ).toContainText("(1)");
});

test("Недоступный товар нельзя добавить в корзину", async ({
  page,
}) => {
  const response = await page.request.get(
    "/api/products?pageSize=50",
  );

  expect(response.ok()).toBeTruthy();

  const data = await response.json();

  const product = data.items.find(
    (item: { available: boolean }) => !item.available,
  );

  expect(product).toBeTruthy();

  await page.goto(`/products/${product.id}`);

  await expect(
    page.getByTestId("product-add-to-cart"),
  ).toBeDisabled();

  await page.getByTestId("nav-cart").click();

  await expect(
    page.getByTestId("cart-empty"),
  ).toBeVisible();
});

test("Пустую корзину нельзя оформить", async ({ page }) => {
  await page.goto("/cart");

  await expect(
    page.getByTestId("cart-empty"),
  ).toBeVisible();

  await expect(
    page.getByTestId("cart-checkout"),
  ).toBeDisabled();

  await page.goto("/checkout");

  await expect(page).toHaveURL(/\/cart$/);
});

test("В localStorage хранятся только ID и количество", async ({
  page,
}) => {
  const product = await addProduct(page);

  const stored = await page.evaluate(() => {
    return JSON.parse(
      localStorage.getItem("pc-shop-cart") ?? "[]",
    );
  });

  expect(stored).toEqual([
    {
      productId: product.id,
      quantity: 1,
    },
  ]);
});

test("Корзина использует актуальную цену товара", async ({
  page,
}) => {
  const product = await addProduct(page);

  const newPrice = product.price + 1000;

  await page.route(
    `**/api/products/${product.id}`,
    async (route) => {
      await route.fulfill({
        json: {
          ...product,
          price: newPrice,
        },
      });
    },
  );

  await page.reload();

  await expect(
    page.getByTestId("cart-total"),
  ).toContainText(
    newPrice.toLocaleString("ru-RU"),
  );
});
