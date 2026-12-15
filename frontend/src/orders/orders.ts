import type { components } from "../generated/api";

export type Order = components["schemas"]["Order"];

export type CreateOrderInput =
  components["schemas"]["CreateOrderInput"];

type OrderConflict =
  components["schemas"]["OrderConflict"];

export class OrderRequestError extends Error {
  problems: OrderConflict["problems"];

  constructor(
    message: string,
    problems: OrderConflict["problems"] = [],
  ) {
    super(message);
    this.problems = problems;
  }
}

export async function createOrder(
  input: CreateOrderInput,
): Promise<Order> {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new OrderRequestError(
      data.message ?? "Не удалось оформить заказ",
      data.problems ?? [],
    );
  }

  return data;
}

export async function getOrders(
  signal?: AbortSignal,
): Promise<Order[]> {
  const response = await fetch("/api/orders", {
    signal,
  });

  if (!response.ok) {
    throw new Error("Не удалось загрузить заказы");
  }

  return response.json();
}

export async function getOrder(
  id: string,
  signal?: AbortSignal,
): Promise<Order> {
  const response = await fetch(
    `/api/orders/${encodeURIComponent(id)}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error("Заказ не найден");
  }

  return response.json();
}
