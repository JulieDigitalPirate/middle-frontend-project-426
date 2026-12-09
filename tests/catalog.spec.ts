
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/catalog");

  await expect(
    page.getByTestId("catalog-item").first(),
  ).toBeVisible();
});

test("Каталог показывает карточки товаров", async ({ page }) => {
  await expect(page.getByTestId("catalog-list")).toBeVisible();
  await expect(page.getByTestId("catalog-item")).toHaveCount(12);
});

test("Карточка содержит название, цену и доступность", async ({ page }) => {
  const item = page.getByTestId("catalog-item").first();

  await expect(
    item.getByTestId("catalog-item-name"),
  ).toBeVisible();

  await expect(
    item.getByTestId("catalog-item-price"),
  ).toContainText("₽");

  await expect(
    item.getByTestId("catalog-item-availability"),
  ).toHaveAttribute("data-available", /^(true|false)$/);
});

test("Фильтр по категории", async ({ page }) => {
  await page.getByTestId("filter-category").selectOption("gpu");

  await expect(
    page.getByTestId("catalog-item-name").first(),
  ).toContainText(/GeForce|NVIDIA|RTX/i);

  await expect(page).toHaveURL(/category=gpu/);
});

test("Поиск по названию", async ({ page }) => {
  await page.getByTestId("filter-search").fill("Kingston FURY");

  await expect(
    page.getByTestId("catalog-item-name"),
  ).toHaveCount(12);

  await expect(
    page.getByTestId("catalog-item-name").first(),
  ).toContainText(/Kingston Fury/i);

  await expect(page).toHaveURL(/search=/);
});

test("Фильтр по цене", async ({ page }) => {
  await page.getByTestId("filter-price-max").fill("5000");

  await expect(page).toHaveURL(/maxPrice=5000/);

  await expect.poll(async () => {
    const prices = await page
      .getByTestId("catalog-item-price")
      .allTextContents();

    return prices.length > 0 && prices.every(
      (price) => Number(price.replace(/\D/g, "")) <= 5000,
    );
  }).toBe(true);
});

test("Фильтр наличия", async ({ page }) => {
  await page.getByTestId("filter-available").check();

  await expect(page.getByTestId("filter-available")).toBeChecked();
  await expect(page).toHaveURL(/available=true/);

  await expect(
    page.locator(
      '[data-testid="catalog-item-availability"][data-available="false"]',
    ),
  ).toHaveCount(0);
});

test("Сброс фильтров", async ({ page }) => {
  await page.getByTestId("filter-search").fill("несуществующий товар");

  await expect(page.getByTestId("catalog-empty")).toBeVisible();

  await page.getByTestId("filter-reset").click();

  await expect(page.getByTestId("filter-search")).toHaveValue("");
  await expect(page.getByTestId("catalog-item")).toHaveCount(12);
  await expect(page).toHaveURL(/\/catalog$/);
});

test("Пустая комбинация фильтров", async ({ page }) => {
  await page.getByTestId("filter-category").selectOption("gpu");
  await page.getByTestId("filter-price-max").fill("1");

  await expect(page.getByTestId("catalog-empty")).toBeVisible();
  await expect(page.getByTestId("catalog-item")).toHaveCount(0);
});

test("Следующая страница меняет товары", async ({ page }) => {
  const firstProduct = await page
    .getByTestId("catalog-item-name")
    .first()
    .innerText();

  await page.getByTestId("catalog-page-next").click();

  await expect(page).toHaveURL(/page=2/);

  await expect(
    page.getByTestId("catalog-item-name").first(),
  ).not.toHaveText(firstProduct);
});

test("Смена фильтра возвращает на первую страницу", async ({ page }) => {
  await page.getByTestId("catalog-page-next").click();
  await expect(page).toHaveURL(/page=2/);

  await page.getByTestId("filter-category").selectOption("gpu");

  await expect(page).not.toHaveURL(/page=2/);
  await expect(page.getByTestId("catalog-page-prev")).toBeDisabled();
});

test("На первой странице назад недоступно", async ({ page }) => {
  await expect(page.getByTestId("catalog-page-prev")).toBeDisabled();
});

test("Фильтры сохраняются после перезагрузки", async ({ page }) => {
  await page.getByTestId("filter-category").selectOption("gpu");

  await expect(page).toHaveURL(/category=gpu/);

  await page.reload();

  await expect(page.getByTestId("filter-category")).toHaveValue("gpu");

  await expect(
    page.getByTestId("catalog-item-name").first(),
  ).toContainText(/GeForce|NVIDIA|RTX/i);
});

test("Назад восстанавливает предыдущие фильтры", async ({ page }) => {
  await page.getByTestId("filter-category").selectOption("gpu");
  await expect(page).toHaveURL(/category=gpu/);

  await page.getByTestId("filter-category").selectOption("cpu");
  await expect(page).toHaveURL(/category=cpu/);

  await page.goBack();

  await expect(page.getByTestId("filter-category")).toHaveValue("gpu");

  await expect(
    page.getByTestId("catalog-item-name").first(),
  ).toContainText(/GeForce|NVIDIA|RTX/i);
});

test("Поиск отправляет один запрос после ввода", async ({ page }) => {
  let requests = 0;

  page.on("request", (request) => {
    const url = new URL(request.url());

    if (url.pathname === "/api/products") {
      requests++;
    }
  });

  await page
    .getByTestId("filter-search")
    .pressSequentially("Kingston FURY", { delay: 30 });

  await expect(
    page.getByTestId("catalog-item-name").first(),
  ).toContainText(/Kingston Fury/i);

  // Проверяем, что дополнительных запросов не было.
  await page.waitForTimeout(400);

  expect(requests).toBe(1);
});

test("На мобильном нет горизонтальной прокрутки", async ({ page }) => {
  await page.setViewportSize({
    width: 390,
    height: 844,
  });

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );

  expect(hasOverflow).toBe(false);
});

test("Невалидные параметры возвращают 400", async ({ request }) => {
  for (const query of [
    "minPrice=abc",
    "page=0",
    "page=-1",
    "pageSize=51",
  ]) {
    const response = await request.get(`/api/products?${query}`);

    expect(response.status()).toBe(400);

    const body = await response.json();
    expect(typeof body.message).toBe("string");
  }
});
