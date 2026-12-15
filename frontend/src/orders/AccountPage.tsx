import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { User } from "../auth/auth";
import { getOrders } from "./orders";
import type { Order } from "./orders";
import "./orders.css";

type Props = {
  user: User;
};

export default function AccountPage({
  user,
}: Props) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");
    setOrders([]);

    getOrders(controller.signal)
      .then(setOrders)
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [user.id]);

  return (
    <section className="account-page">
      <h1>Личный кабинет</h1>

      <p>{user.email}</p>

      <h2>История заказов</h2>

      {loading ? (
        <p>Загрузка заказов...</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : orders.length === 0 ? (
        <div data-testid="account-orders-empty">
          <p>У вас пока нет заказов</p>
          <Link to="/catalog">
            Перейти в каталог
          </Link>
        </div>
      ) : (
        <div
          className="account-orders"
          data-testid="account-orders"
        >
          {orders.map((order) => (
            <article
              className="account-order"
              data-testid="account-order-item"
              key={order.id}
            >
              <h3>Заказ №{order.id}</h3>

              <p>
                {new Date(
                  order.createdAt,
                ).toLocaleString("ru-RU")}
              </p>

              <span
                className="order-status"
                data-testid="order-status"
                data-status={order.status}
              >
                Оплачен
              </span>

              <p>
                Получение:{" "}
                {order.method === "delivery"
                  ? "Доставка"
                  : "Самовывоз"}
              </p>

              {order.address && (
                <p>Адрес: {order.address}</p>
              )}

              <ul className="order-lines">
                {order.items.map((item) => (
                  <li
                    key={item.productId}
                    data-testid="account-order-line"
                  >
                    <strong>{item.name}</strong>

                    <span
                      data-testid="account-order-line-qty"
                    >
                      {item.quantity} шт.
                    </span>

                    <span
                      data-testid="account-order-line-price"
                    >
                      {item.price.toLocaleString("ru-RU")} ₽
                    </span>
                  </li>
                ))}
              </ul>

              <h3 data-testid="order-total">
                Итого:{" "}
                {order.total.toLocaleString("ru-RU")} ₽
              </h3>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
