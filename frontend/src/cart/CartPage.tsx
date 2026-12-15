import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProduct } from "../catalog/catalog";
import type { Product } from "../catalog/catalog";
import type { CartItem } from "./cart";
import "./cart.css";

type Props = {
  items: CartItem[];
  onChangeQuantity: (
    productId: number,
    quantity: number,
  ) => void;
  onRemove: (productId: number) => void;
};

type CartProduct = {
  productId: number;
  product: Product | null;
};

export default function CartPage({
  items,
  onChangeQuantity,
  onRemove,
}: Props) {
  const [products, setProducts] = useState<CartProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const productIds = items
    .map((item) => item.productId)
    .join(",");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    const ids = productIds
      ? productIds.split(",").map(Number)
      : [];

    Promise.all(
      ids.map(async (productId) => {
        try {
          const product = await getProduct(
            String(productId),
            controller.signal,
          );

          return { productId, product };
        } catch {
          return { productId, product: null };
        }
      }),
    )
      .then((result) => {
        if (!controller.signal.aborted) {
          setProducts(result);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Не удалось загрузить корзину");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [productIds]);

  if (items.length === 0) {
    return (
      <section className="cart-page">
        <h1>Корзина</h1>

        <div data-testid="cart-empty">
          <p>Ваша корзина пуста</p>
          <Link to="/catalog">Перейти в каталог</Link>
        </div>

        <button data-testid="cart-checkout" disabled>
          Оформить заказ
        </button>
      </section>
    );
  }

  if (loading) {
    return <p>Загрузка корзины...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  const total = items.reduce((sum, item) => {
    const product = products.find(
      (entry) => entry.productId === item.productId,
    )?.product;

    if (!product?.available) {
      return sum;
    }

    return sum + product.price * item.quantity;
  }, 0);

  const canCheckout = items.every((item) => {
    const product = products.find(
      (entry) => entry.productId === item.productId,
    )?.product;

    return Boolean(
      product?.available &&
      item.quantity <= product.stock,
    );
  });

  return (
    <section className="cart-page">
      <h1>Корзина</h1>

      <div className="cart-list">
        {items.map((item) => {
          const product = products.find(
            (entry) => entry.productId === item.productId,
          )?.product;

          return (
            <article
              key={item.productId}
              className="cart-item"
              data-testid="cart-item"
            >
              {product ? (
                <>
                  <div className="cart-item-info">
                    <Link to={`/products/${product.id}`}>
                      {product.name}
                    </Link>

                    <p>
                      {product.price.toLocaleString("ru-RU")} ₽
                    </p>

                    {!product.available && (
                      <p role="alert">
                        Товар больше недоступен
                      </p>
                    )}

                    {product.available &&
                      item.quantity > product.stock && (
                        <p role="alert">
                          Недостаточно товара в наличии
                        </p>
                      )}
                  </div>

                  <label>
                    Количество

                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, product.stock)}
                      step={1}
                      data-testid="cart-item-qty"
                      value={item.quantity}
                      disabled={!product.available}
                      onChange={(event) => {
                        const quantity = Number(
                          event.target.value,
                        );

                        if (
                          Number.isSafeInteger(quantity) &&
                          quantity >= 1 &&
                          quantity <= product.stock
                        ) {
                          onChangeQuantity(
                            item.productId,
                            quantity,
                          );
                        }
                      }}
                    />
                  </label>
                </>
              ) : (
                <p>Товар больше недоступен в каталоге</p>
              )}

              <button
                data-testid="cart-item-remove"
                onClick={() => onRemove(item.productId)}
              >
                Удалить
              </button>
            </article>
          );
        })}
      </div>

      <div className="cart-summary">
        <h2 data-testid="cart-total">
          Итого: {total.toLocaleString("ru-RU")} ₽
        </h2>

        <Link to="/catalog">Продолжить покупки</Link>

        {canCheckout ? (
          <Link
            className="cart-primary-button"
            data-testid="cart-checkout"
            to="/checkout"
          >
            Оформить заказ
          </Link>
        ) : (
          <button data-testid="cart-checkout" disabled>
            Оформить заказ
          </button>
        )}
      </div>
    </section>
  );
}
