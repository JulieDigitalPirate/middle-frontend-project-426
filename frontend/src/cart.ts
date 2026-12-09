export type CartItem = {
  productId: number;
  quantity: number;
};

const CART_KEY = "pc-shop-cart";

export function loadCart(): CartItem[] {
  try {
    const value = localStorage.getItem(CART_KEY);

    if (!value) {
      return [];
    }

    const items: unknown = JSON.parse(value);

    if (!Array.isArray(items)) {
      return [];
    }

    return items.filter(
      (item): item is CartItem =>
        item !== null &&
        typeof item === "object" &&
        Number.isSafeInteger(item.productId) &&
        item.productId > 0 &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}
