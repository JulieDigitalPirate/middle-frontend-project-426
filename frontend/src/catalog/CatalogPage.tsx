
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getCategories, getProducts } from "./catalog";
import type { Category, ProductList } from "./catalog";
import ProductCard from "./ProductCard";

import "./catalog.css";

function readFilters(params: URLSearchParams) {
  return {
    category: params.get("category") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    available: params.get("available") === "true",
    search: params.get("search") ?? "",
  };
}

type Filters = ReturnType<typeof readFilters>;

export default function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const url = params.toString();

  const [filters, setFilters] = useState<Filters>(
    () => readFilters(params),
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [result, setResult] = useState<ProductList | null>(null);
  const [error, setError] = useState("");

  const page = Number(params.get("page") ?? 1);
  const urlSearch = params.get("search") ?? "";

  useEffect(() => {
    setFilters(readFilters(new URLSearchParams(url)));
  }, [url]);

  useEffect(() => {
    const controller = new AbortController();

    getCategories(controller.signal)
      .then(setCategories)
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    // Пока пользователь печатает, новый запрос не отправляем.
    if (filters.search !== urlSearch) {
      return;
    }

    const controller = new AbortController();

    setError("");

    getProducts(
      new URLSearchParams(url),
      controller.signal,
    )
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult(data);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, [url, filters.search, urlSearch]);

  useEffect(() => {
    if (filters.search === urlSearch) return;

    const timeout = window.setTimeout(() => {
      const next = new URLSearchParams(url);

      if (filters.search) {
        next.set("search", filters.search);
      } else {
        next.delete("search");
      }

      next.delete("page");
      setParams(next);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [filters.search, urlSearch, url, setParams]);

  function updateFilter<K extends keyof Filters>(
    name: K,
    value: Filters[K],
  ) {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "search") return;

    const next = new URLSearchParams(url);

    if (value === "" || value === false) {
      next.delete(name);
    } else {
      next.set(name, String(value));
    }

    // Сохраняем введённый текст поиска при смене фильтра.
    if (filters.search) {
      next.set("search", filters.search);
    } else {
      next.delete("search");
    }

    next.delete("page");
    setParams(next);
  }

  function resetFilters() {
    setFilters(readFilters(new URLSearchParams()));
    setParams(new URLSearchParams());
  }

  function changePage(nextPage: number) {
    if (
      nextPage < 1 ||
      !result ||
      nextPage > result.totalPages
    ) {
      return;
    }

    const next = new URLSearchParams(url);
    next.set("page", String(nextPage));

    setParams(next);
  }

  return (
    <section className="catalog">
      <h1>Каталог товаров</h1>

      <div className="catalog-layout">
        <aside
          className="catalog-filters"
          data-testid="catalog-filters"
        >
          <h2>Фильтры</h2>

          <label>
            Категория

            <select
              data-testid="filter-category"
              value={filters.category}
              onChange={(event) =>
                updateFilter("category", event.target.value)
              }
            >
              <option value="">Все категории</option>

              {categories.map((category) => (
                <option
                  key={category.slug}
                  value={category.slug}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Цена от

            <input
              data-testid="filter-price-min"
              type="number"
              min={0}
              step={1}
              value={filters.minPrice}
              onChange={(event) =>
                updateFilter("minPrice", event.target.value)
              }
            />
          </label>

          <label>
            Цена до

            <input
              data-testid="filter-price-max"
              type="number"
              min={0}
              step={1}
              value={filters.maxPrice}
              onChange={(event) =>
                updateFilter("maxPrice", event.target.value)
              }
            />
          </label>

          <label className="filter-checkbox">
            <input
              data-testid="filter-available"
              type="checkbox"
              checked={filters.available}
              onChange={(event) =>
                updateFilter("available", event.target.checked)
              }
            />

            Только в наличии
          </label>

          <label>
            Поиск

            <input
              data-testid="filter-search"
              type="search"
              placeholder="Название товара"
              value={filters.search}
              onChange={(event) =>
                updateFilter("search", event.target.value)
              }
            />
          </label>

          <button
            data-testid="filter-reset"
            onClick={resetFilters}
          >
            Сбросить фильтры
          </button>
        </aside>

        <div className="catalog-results">
          {error ? (
            <p role="alert">{error}</p>
          ) : !result ? (
            <p>Загрузка товаров...</p>
          ) : (
            <>
              <p>Найдено товаров: {result.total}</p>

              <div
                className="catalog-list"
                data-testid="catalog-list"
              >
                {result.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>

              {result.items.length === 0 && (
                <p data-testid="catalog-empty">
                  По выбранным фильтрам ничего не найдено
                </p>
              )}

              <div
                className="catalog-pagination"
                data-testid="catalog-pagination"
              >
                <button
                  data-testid="catalog-page-prev"
                  disabled={page <= 1}
                  onClick={() => changePage(page - 1)}
                >
                  Назад
                </button>

                <span>
                  {page} / {Math.max(result.totalPages, 1)}
                </span>

                <button
                  data-testid="catalog-page-next"
                  disabled={page >= result.totalPages}
                  onClick={() => changePage(page + 1)}
                >
                  Вперёд
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
