import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProduct } from "./catalog";
import type { Product } from "./catalog";
import "../home/home.css";

type Props = {
  onAddToCart: (product: Product) => void;
};

export default function ProductPage({
  onAddToCart,
}: Props) {
  const { id } = useParams();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setProduct(null);
    setError("");
    setAdded(false);
    setLoading(true);

    getProduct(id ?? "", controller.signal)
      .then(setProduct)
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
  }, [id]);

  if (loading) {
    return <p>Загрузка...</p>;
  }

  if (error || !product) {
    return (
      <section>
        <h1>{error || "Товар не найден"}</h1>
        <Link to="/catalog">Вернуться в каталог</Link>
      </section>
    );
  }

  return (
    <section className="product-detail">
      <Link to="/catalog">← Каталог</Link>

      <h1 data-testid="product-name">
        {product.name}
      </h1>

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

      <p data-testid="product-description">
        {product.description}
      </p>

      <p>Производитель: {product.brand}</p>

      <h2 data-testid="product-price">
        {product.price.toLocaleString("ru-RU")} ₽
      </h2>

      <p
        style={{
          color: product.available ? "green" : "red",
        }}
      >
        {product.available ? "В наличии" : "Нет в наличии"}
      </p>

      <button
        className="cart-primary-button"
        data-testid="product-add-to-cart"
        disabled={!product.available}
        onClick={() => {
          onAddToCart(product);
          setAdded(true);
        }}
      >
        В корзину
      </button>

      {added && (
        <p>
          Товар добавлен.{" "}
          <Link to="/cart">Перейти в корзину</Link>
        </p>
      )}
    </section>
  );
}
