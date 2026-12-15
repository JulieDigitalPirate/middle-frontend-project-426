import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import type { CartItem } from "../cart/cart";
import {
  createOrder,
  OrderRequestError,
} from "./orders";
import type {
  Order,
  CreateOrderInput,
} from "./orders";
import "./orders.css";

type Props = {
  items: CartItem[];
  onSuccess: (order: Order) => void;
};

export default function CheckoutPage({
  items,
  onSuccess,
}: Props) {
  const [method, setMethod] =
    useState<CreateOrderInput["method"]>("delivery");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [problems, setProblems] = useState<
    { productId: number; message: string }[]
  >([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (loading || !items.length) {
      return;
    }

    setError("");
    setProblems([]);

    if (method === "delivery" && !address.trim()) {
      setError("Укажите адрес доставки");
      return;
    }

    setLoading(true);

    try {
      const order = await createOrder({
        items: items.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
        method,
        name: name.trim(),
        phone: phone.trim(),
        ...(method === "delivery"
          ? { address: address.trim() }
          : {}),
      });

      onSuccess(order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ошибка оформления заказа",
      );

      if (err instanceof OrderRequestError) {
        setProblems(err.problems);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="checkout-page">
      <Link to="/cart">← Вернуться в корзину</Link>

      <h1>Оформление заказа</h1>

      <form
        className="checkout-form"
        data-testid="checkout-form"
        onSubmit={handleSubmit}
      >
        <label>
          Способ получения

          <select
            data-testid="checkout-method"
            value={method}
            onChange={(event) =>
              setMethod(
                event.target.value as
                  CreateOrderInput["method"],
              )
            }
          >
            <option value="delivery">
              Доставка
            </option>

            <option value="pickup">
              Самовывоз
            </option>
          </select>
        </label>

        <label>
          Имя получателя

          <input
            data-testid="checkout-name"
            value={name}
            maxLength={200}
            required
            onChange={(event) =>
              setName(event.target.value)
            }
          />
        </label>

        <label>
          Телефон

          <input
            type="tel"
            data-testid="checkout-phone"
            value={phone}
            minLength={5}
            maxLength={30}
            required
            onChange={(event) =>
              setPhone(event.target.value)
            }
          />
        </label>

        {method === "delivery" && (
          <label>
            Адрес доставки

            <input
              data-testid="checkout-address"
              value={address}
              maxLength={500}
              required
              onChange={(event) =>
                setAddress(event.target.value)
              }
            />
          </label>
        )}

        {error && (
          <div
            className="order-error"
            data-testid="order-error"
            role="alert"
          >
            <p>{error}</p>

            {problems.length > 0 && (
              <ul>
                {problems.map((problem) => (
                  <li key={problem.productId}>
                    Товар №{problem.productId}:{" "}
                    {problem.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <button
          type="submit"
          className="cart-primary-button"
          data-testid="checkout-submit"
          disabled={loading || items.length === 0}
        >
          {loading
            ? "Оформляем заказ..."
            : "Оформить заказ"}
        </button>
      </form>
    </section>
  );
}
