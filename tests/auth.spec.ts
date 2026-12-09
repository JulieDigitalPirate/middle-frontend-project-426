
import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

const password = "TestPassword123!";

function createEmail() {
  return `user-${randomUUID()}@example.com`;
}

async function signup(page: Page, email: string) {
  await page.goto("/signup");
  await page.getByTestId("auth-email").fill(email);
  await page.getByTestId("auth-password").fill(password);
  await page.getByTestId("auth-submit").click();
  await expect(page.getByTestId("nav-account")).toBeVisible();
}

async function signout(page: Page) {
  await page.getByTestId("nav-signout").click();
  await expect(page.getByTestId("nav-signin")).toBeVisible();
}

async function signin(
  page: Page,
  email: string,
  userPassword = password,
) {
  await page.goto("/signin");
  await page.getByTestId("auth-email").fill(email);
  await page.getByTestId("auth-password").fill(userPassword);
  await page.getByTestId("auth-submit").click();
}

test("Новый пользователь регистрируется", async ({ page }) => {
  await signup(page, createEmail());

  await expect(page.getByTestId("nav-account")).toBeVisible();
  await expect(page.getByTestId("nav-signout")).toBeVisible();
  await expect(page.getByTestId("nav-signup")).toBeHidden();
});

test("Пользователь входит в аккаунт", async ({ page }) => {
  const email = createEmail();

  await signup(page, email);
  await signout(page);
  await signin(page, email);

  await expect(page.getByTestId("nav-account")).toBeVisible();
});

test("Выход завершает сессию", async ({ page }) => {
  await signup(page, createEmail());

  const cookies = await page.context().cookies();
  const session = cookies.find((cookie) => cookie.name === "session");

  expect(session).toBeDefined();

  await signout(page);

  await expect(page.getByTestId("nav-account")).toBeHidden();

  const response = await page.request.get("/api/auth/me", {
    headers: {
      Cookie: `session=${session!.value}`,
    },
  });

  expect(response.status()).toBe(401);

  await page.goto("/account");
  await expect(page).toHaveURL(/\/signin$/);
});

test("Повторная регистрация отклоняется", async ({ page }) => {
  const email = createEmail();

  await signup(page, email);
  await signout(page);

  await page.goto("/signup");
  await page.getByTestId("auth-email").fill(email);
  await page.getByTestId("auth-password").fill(password);
  await page.getByTestId("auth-submit").click();

  await expect(page.getByTestId("auth-error")).toBeVisible();
  await expect(page.getByTestId("auth-error")).toContainText(
    "уже существует",
  );
  await expect(page.getByTestId("nav-account")).toBeHidden();
});

test("Вход с неверным паролем отклоняется", async ({ page }) => {
  const email = createEmail();

  await signup(page, email);
  await signout(page);
  await signin(page, email, "WrongPassword");

  await expect(page.getByTestId("auth-error")).toBeVisible();
  await expect(page.getByTestId("auth-error")).toContainText(
    "Неверный email или пароль",
  );
  await expect(page.getByTestId("nav-account")).toBeHidden();
});

test("Сессия сохраняется после перезагрузки", async ({ page }) => {
  await signup(page, createEmail());

  await page.reload();

  await expect(page.getByTestId("nav-account")).toBeVisible();
  await expect(page.getByTestId("nav-signout")).toBeVisible();
});

test("Личный кабинет защищен от гостей", async ({ page }) => {
  await page.goto("/account");

  await expect(page).toHaveURL(/\/signin$/);
  await expect(page.getByTestId("auth-submit")).toBeVisible();
  await expect(page.getByTestId("nav-account")).toBeHidden();
});
