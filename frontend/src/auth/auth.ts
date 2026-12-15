
import type { components } from "../generated/api";

export type User = components["schemas"]["User"];
export type AuthInput = components["schemas"]["AuthInput"];

type ApiError = components["schemas"]["ApiError"];

export async function authenticate(
  mode: "signup" | "signin",
  body: AuthInput,
): Promise<User> {
  const response = await fetch(`/api/auth/${mode}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error: ApiError = await response.json();
    throw new Error(error.message);
  }

  return response.json();
}

export async function getCurrentUser(): Promise<User | null> {
  const response = await fetch("/api/auth/me");

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Не удалось получить пользователя");
  }

  return response.json();
}

export async function signout(): Promise<void> {
  const response = await fetch("/api/auth/signout", {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error("Не удалось выйти из аккаунта");
  }
}
