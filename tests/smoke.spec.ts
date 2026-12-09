import { test, expect } from "@playwright/test";

test("Главная страница открывается без ошибок", async ({ page }) => {
  const errors: string[] = [];

  page.on("pageerror", (error) => {
    errors.push(error.message);
  });

  const response = await page.goto("/");

  expect(response?.status()).toBe(200);

  await expect(
    page.getByRole("heading", { level: 1 })
  ).toBeVisible();

  expect(errors).toEqual([]);
});

test("Health-check отвечает успешно", async ({ request }) => {
  const response = await request.get("/api/health");

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});
