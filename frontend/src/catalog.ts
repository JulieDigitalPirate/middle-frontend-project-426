
import type { components } from "./generated/api";

export type Product = components["schemas"]["Product"];
export type Category = components["schemas"]["Category"];
export type ProductList = components["schemas"]["ProductList"];

export async function getCategories(
  signal?: AbortSignal,
): Promise<Category[]> {
  const response = await fetch("/api/categories", { signal });

  if (!response.ok) {
    throw new Error("Не удалось загрузить категории");
  }

  return response.json();
}

export async function getProducts(
  params: URLSearchParams,
  signal?: AbortSignal,
): Promise<ProductList> {
  const response = await fetch(
    `/api/products?${params.toString()}`,
    { signal },
  );

  if (!response.ok) {
    const error = await response.json();

    throw new Error(
      error.message || "Не удалось загрузить товары",
    );
  }

  return response.json();
}
