
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProduct } from "./catalog";
import type { Product } from "./catalog";

export default function ProductPage() {
  const { id } = useParams();

  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    setProduct(null);
    setError("");

    getProduct(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setProduct(data);
        }
      })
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
        <h1>{error}</h1>
        <Link to="/catalog">Вернуться в каталог</Link>
      </section>
    );
  }

  if (!product) {
    return <p>Загрузка товара...</p>;
  }

  return (
    <section className="product-detail">
      <Link to="/catalog">← Каталог</Link>

      <h1>{product.name}</h1>

      {product.imageUrl ? (
        <img
          className="product-detail-image"
          src={product.imageUrl}
          alt={product.name}
        />
      ) : (
        <div className="product-placeholder">
          Нет изображения
        </div>
      )}

      <p>{product.description}</p>
      <p>Производитель: {product.brand}</p>

      <h2>{product.price.toLocaleString("ru-RU")} ₽</h2>

      <p
        className={
          product.available
            ? "product-available"
            : "product-unavailable"
        }
      >
        {product.available ? "В наличии" : "Нет в наличии"}
      </p>
    </section>
  );
}
