
import type { components } from "../generated/api";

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
export type Promo = components["schemas"]["Promo"];

export async function getPromos(
  signal?: AbortSignal,
): Promise<Promo[]> {
  const response = await fetch("/api/promos", { signal });

  if (!response.ok) {
    throw new Error("Не удалось загрузить предложения");
  }

  return response.json();
}

export async function getProduct(
  id: string,
  signal?: AbortSignal,
): Promise<Product> {
  const response = await fetch(
    `/api/products/${encodeURIComponent(id)}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "Товар не найден"
        : "Не удалось загрузить товар",
    );
  }

  return response.json();
}
