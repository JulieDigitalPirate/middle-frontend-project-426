
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPromos } from "../catalog/catalog";
import type { Promo } from "../catalog/catalog";

import "./home.css";

export default function HomePage() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    getPromos(controller.signal)
      .then(setPromos)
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
  }, []);

  return (
    <section className="home">
      <div className="home-hero">
        <h1>Интернет-магазин комплектующих для ПК</h1>

        <p>
          Видеокарты, процессоры, материнские платы,
          оперативная память и накопители для вашего
          компьютера.
        </p>

        <Link className="home-catalog-button" to="/catalog">
          Перейти в каталог
        </Link>
      </div>

      <section
        className="home-promo"
        data-testid="home-promo"
      >
        <h2>Выбор магазина</h2>

        {loading && <p>Загрузка предложений...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && promos.length === 0 && (
          <p>Сейчас нет специальных предложений</p>
        )}

        <div className="home-promo-grid">
          {promos.map((promo) => (
            <Link
              key={promo.id}
              className="home-promo-item"
              data-testid="home-promo-item"
              to={`/products/${promo.product.id}`}
            >
              {promo.product.imageUrl ? (
                <img
                  className="home-promo-image"
                  src={promo.product.imageUrl}
                  alt={promo.product.name}
                />
              ) : (
                <div className="product-placeholder">
                  Нет изображения
                </div>
              )}

              <div className="home-promo-content">
                <h3>{promo.title}</h3>
                <p>{promo.description}</p>

                <div className="home-promo-footer">
                  <strong>
                    {promo.product.price.toLocaleString("ru-RU")} ₽
                  </strong>

                  <span>{promo.product.name}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </section>
  );
}
