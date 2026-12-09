import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

async function registerUser(page: Page) {
  const email = `buyer-${randomUUID()}@example.com`;
  const password = "Password123";

  const response = await page.request.post(
    "/api/auth/signup",
    {
      data: { email, password },
    },
  );

  expect(response.status()).toBe(201);

  return { email, password };
}

async function getAvailableProduct(page: Page) {
  const response = await page.request.get(
    "/api/products?available=true&pageSize=50",
  );

  expect(response.ok()).toBeTruthy();

  const data = await response.json();

  const product = data.items.find(
    (item: { stock: number }) => item.stock >= 2,
  );

  expect(product).toBeTruthy();

  return product;
}

async function addToCart(page: Page) {
  const product = await getAvailableProduct(page);

  await page.goto(`/products/${product.id}`);

  await page
    .getByTestId("product-add-to-cart")
    .click();

  await expect(
    page.getByTestId("nav-cart"),
  ).toContainText("(1)");

  return product;
}

async function fillCheckout(page: Page) {
  await page
    .getByTestId("checkout-method")
    .selectOption("pickup");

  await page
    .getByTestId("checkout-name")
    .fill("Иван Иванов");

  await page
    .getByTestId("checkout-phone")
    .fill("+79991234567");
}

async function createApiOrder(page: Page) {
  const product = await getAvailableProduct(page);

  const response = await page.request.post(
    "/api/orders",
    {
      data: {
        items: [
          {
            productId: product.id,
            quantity: 1,
          },
        ],
        method: "pickup",
        name: "Иван Иванов",
        phone: "+79991234567",
      },
    },
  );

  expect(response.status()).toBe(201);

  return response.json();
}

test("Гость не может оформить заказ", async ({ page }) => {
  const product = await addToCart(page);

  await page.goto("/checkout");

  await expect(page).toHaveURL(/\/signin$/);

  const response = await page.request.post(
    "/api/orders",
    {
      data: {
        items: [
          {
            productId: product.id,
            quantity: 1,
          },
        ],
        method: "pickup",
        name: "Иван",
        phone: "+79991234567",
      },
    },
  );

  expect(response.status()).toBe(401);
});

test("Пользователь оформляет заказ и видит успех", async ({
  page,
}) => {
  await registerUser(page);

  const product = await addToCart(page);

  await page.getByTestId("nav-cart").click();
  await page.getByTestId("cart-checkout").click();

  await fillCheckout(page);

  await page.getByTestId("checkout-submit").click();

  await expect(
    page.getByTestId("order-success"),
  ).toBeVisible();

  await expect(
    page.getByTestId("order-total"),
  ).toContainText(
    product.price.toLocaleString("ru-RU"),
  );

  await expect(
    page.getByTestId("order-status"),
  ).toHaveAttribute("data-status", "paid");

  const cart = await page.evaluate(() =>
    JSON.parse(
      localStorage.getItem("pc-shop-cart") ?? "[]",
    ),
  );

  expect(cart).toEqual([]);

  await page.reload();

  await expect(
    page.getByTestId("order-success"),
  ).toBeVisible();
});

test("Пустую корзину нельзя оформить", async ({ page }) => {
  await registerUser(page);

  await page.goto("/checkout");

  await expect(page).toHaveURL(/\/cart$/);

  await expect(
    page.getByTestId("cart-checkout"),
  ).toBeDisabled();

  const response = await page.request.post(
    "/api/orders",
    {
      data: {
        items: [],
        method: "pickup",
        name: "Иван",
        phone: "+79991234567",
      },
    },
  );

  expect(response.status()).toBe(400);
});

test("Сервер рассчитывает итог самостоятельно", async ({
  page,
}) => {
  await registerUser(page);

  const product = await getAvailableProduct(page);

  const response = await page.request.post(
    "/api/orders",
    {
      data: {
        items: [
          {
            productId: product.id,
            quantity: 2,
            price: 1,
          },
        ],
        method: "pickup",
        name: "Иван",
        phone: "+79991234567",
        total: 1,
      },
    },
  );

  // Допустимо отклонить запрос с лишними полями.
  if (response.status() === 400) {
    const orders = await page.request.get("/api/orders");
    expect(await orders.json()).toEqual([]);
    return;
  }

  expect(response.status()).toBe(201);

  const order = await response.json();

  expect(order.total).toBe(product.price * 2);
  expect(order.items[0].price).toBe(product.price);

  expect(order.total).toBe(
    order.items.reduce(
      (
        sum: number,
        item: { price: number; quantity: number },
      ) => sum + item.price * item.quantity,
      0,
    ),
  );
});

test("Адрес обязателен только для доставки", async ({
  page,
}) => {
  await registerUser(page);
  await addToCart(page);

  await page.goto("/checkout");

  await page
    .getByTestId("checkout-method")
    .selectOption("delivery");

  await expect(
    page.getByTestId("checkout-address"),
  ).toBeVisible();

  await expect(
    page.getByTestId("checkout-address"),
  ).toHaveAttribute("required", "");

  await page
    .getByTestId("checkout-method")
    .selectOption("pickup");

  await expect(
    page.getByTestId("checkout-address"),
  ).toHaveCount(0);

  await fillCheckout(page);

  await page.getByTestId("checkout-submit").click();

  await expect(
    page.getByTestId("order-success"),
  ).toBeVisible();
});

test("Недоступный товар отклоняет весь заказ", async ({
  page,
}) => {
  await registerUser(page);

  const availableProduct =
    await getAvailableProduct(page);

  const response = await page.request.get(
    "/api/products?pageSize=50",
  );

  expect(response.ok()).toBeTruthy();

  const data = await response.json();

  const unavailableProduct = data.items.find(
    (item: { available: boolean }) => !item.available,
  );

  expect(unavailableProduct).toBeTruthy();

  await page.goto("/");

  await page.evaluate(
    ({ availableId, unavailableId }) => {
      localStorage.setItem(
        "pc-shop-cart",
        JSON.stringify([
          { productId: availableId, quantity: 1 },
          { productId: unavailableId, quantity: 1 },
        ]),
      );
    },
    {
      availableId: availableProduct.id,
      unavailableId: unavailableProduct.id,
    },
  );

  await page.goto("/checkout");

  await fillCheckout(page);

  const responsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith("/api/orders") &&
      response.request().method() === "POST",
  );

  await page.getByTestId("checkout-submit").click();

  const orderResponse = await responsePromise;

  expect(orderResponse.status()).toBe(409);

  const error = await orderResponse.json();

  expect(error.problems).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        productId: unavailableProduct.id,
      }),
    ]),
  );

  await expect(
    page.getByTestId("order-error"),
  ).toBeVisible();

  const ordersResponse =
    await page.request.get("/api/orders");

  expect(await ordersResponse.json()).toEqual([]);

  const productResponse = await page.request.get(
    `/api/products/${availableProduct.id}`,
  );

  const product = await productResponse.json();

  expect(product.stock).toBe(availableProduct.stock);

  await expect(
    page.getByTestId("nav-cart"),
  ).toContainText("(2)");
});

test("Пользователь видит только собственные заказы", async ({
  page,
  browser,
}) => {
  await registerUser(page);

  const firstOrder = await createApiOrder(page);

  const secondContext = await browser.newContext({
    baseURL:
      process.env.BASE_URL ??
      "http://localhost:3000",
  });

  try {
    const secondPage = await secondContext.newPage();

    await registerUser(secondPage);

    const secondOrder = await createApiOrder(secondPage);

    await page.goto("/account");

    await expect(
      page.getByTestId("account-order-item"),
    ).toHaveCount(1);

    await expect(
      page.getByTestId("account-order-item"),
    ).toContainText(`Заказ №${firstOrder.id}`);

    await secondPage.goto("/account");

    await expect(
      secondPage.getByTestId("account-order-item"),
    ).toHaveCount(1);

    await expect(
      secondPage.getByTestId("account-order-item"),
    ).toContainText(`Заказ №${secondOrder.id}`);

    const foreignOrder = await page.request.get(
      `/api/orders/${secondOrder.id}`,
    );

    expect(foreignOrder.status()).toBe(404);
  } finally {
    await secondContext.close();
  }
});

test("История заказа содержит состав, цены и итог", async ({
  page,
}) => {
  await registerUser(page);

  const order = await createApiOrder(page);

  await page.goto("/account");

  const orderItem =
    page.getByTestId("account-order-item");

  await expect(orderItem).toHaveCount(1);

  await expect(
    orderItem.getByTestId("order-status"),
  ).toHaveAttribute("data-status", "paid");

  const line = orderItem.getByTestId("account-order-line");

  await expect(line).toHaveCount(1);

  await expect(line).toContainText(
    order.items[0].name,
  );

  await expect(
    line.getByTestId("account-order-line-qty"),
  ).toContainText(
    String(order.items[0].quantity),
  );

  await expect(
    line.getByTestId("account-order-line-price"),
  ).toContainText(
    order.items[0].price.toLocaleString("ru-RU"),
  );

  await expect(
    orderItem.getByTestId("order-total"),
  ).toContainText(
    order.total.toLocaleString("ru-RU"),
  );
});
test("Сервер отклоняет доставку без адреса", async ({
  page,
}) => {
  await registerUser(page);

  const product = await getAvailableProduct(page);

  const response = await page.request.post(
    "/api/orders",
    {
      data: {
        items: [
          {
            productId: product.id,
            quantity: 1,
          },
        ],
        method: "delivery",
        name: "Иван",
        phone: "+79991234567",
      },
    },
  );

  expect(response.status()).toBe(400);
});
test("Новый пользователь не имеет заказов", async ({
  page,
}) => {
  await registerUser(page);

  await page.goto("/account");

  await expect(
    page.getByTestId("account-orders-empty"),
  ).toBeVisible();
});
