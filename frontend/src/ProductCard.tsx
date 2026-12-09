
import { Link } from "react-router-dom";
import type { Product } from "./catalog";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  return (
    <article
      className="product-card"
      data-testid="catalog-item"
    >
      {product.imageUrl ? (
        <img
          className="product-image"
          src={product.imageUrl}
          alt={product.name}
        />
      ) : (
        <div className="product-placeholder">
          Нет изображения
        </div>
      )}

      <div className="product-content">
        <Link
          to={`/products/${product.id}`}
          data-testid="catalog-item-name"
        >
          {product.name}
        </Link>

        <p>{product.description}</p>

        <strong data-testid="catalog-item-price">
          {product.price.toLocaleString("ru-RU")} ₽
        </strong>

        <p
          data-testid="catalog-item-availability"
          data-available={String(product.available)}
          className={
            product.available
              ? "product-available"
              : "product-unavailable"
          }
        >
          {product.available ? "В наличии" : "Нет в наличии"}
        </p>
      </div>
    </article>
  );
}
