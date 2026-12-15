import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getOrder } from "./orders";
import type { Order } from "./orders";
import "./orders.css";

export default function OrderSuccessPage() {
  const { id } = useParams();

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setOrder(null);
    setError("");

    getOrder(id ?? "", controller.signal)
      .then(setOrder)
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (error) {
    return (
      <section>
        <p role="alert">{error}</p>
        <Link to="/account">Личный кабинет</Link>
      </section>
    );
  }

  if (!order) {
    return <p>Загрузка заказа...</p>;
  }

  return (
    <section
      className="order-success"
      data-testid="order-success"
    >
      <h1>Заказ успешно оформлен!</h1>

      <p>Ваш заказ №{order.id}</p>

      <p
        className="order-status"
        data-testid="order-status"
        data-status={order.status}
      >
        Оплачен
      </p>

      <h2>Состав заказа</h2>

      <ul className="order-lines">
        {order.items.map((item) => (
          <li key={item.productId}>
            {item.name} — {item.quantity} шт. ×{" "}
            {item.price.toLocaleString("ru-RU")} ₽
          </li>
        ))}
      </ul>

      <h2 data-testid="order-total">
        Итого: {order.total.toLocaleString("ru-RU")} ₽
      </h2>

      <p>
        Получение:{" "}
        {order.method === "delivery"
          ? "Доставка"
          : "Самовывоз"}
      </p>

      {order.address && (
        <p>Адрес: {order.address}</p>
      )}

      <Link to="/account">
        Перейти в личный кабинет
      </Link>

      {" | "}

      <Link to="/catalog">
        Продолжить покупки
      </Link>
    </section>
  );
}
