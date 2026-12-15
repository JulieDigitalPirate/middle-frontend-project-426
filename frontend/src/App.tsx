import { useEffect, useState } from "react";
import {
  Link,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";

import AuthForm from "./auth/AuthForm";
import { getCurrentUser, signout } from "./auth/auth";
import type { User } from "./auth/auth";

import CatalogPage from "./catalog/CatalogPage";
import ProductPage from "./catalog/ProductPage";
import type { Product } from "./catalog/catalog";

import HomePage from "./home/HomePage";

import CartPage from "./cart/CartPage";
import { loadCart, saveCart } from "./cart/cart";

import CheckoutPage from "./orders/CheckoutPage";
import OrderSuccessPage from "./orders/OrderSuccessPage";
import AccountPage from "./orders/AccountPage";
import type { Order } from "./orders/orders";

export default function App() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cart, setCart] = useState(loadCart);
  const [completedOrderId, setCompletedOrderId] =
  useState<number | null>(null);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  function handleAddToCart(product: Product) {
    if (!product.available || product.stock < 1) {
      return;
    }
    setCompletedOrderId(null);
    setCart((current) => {
      const existing = current.find(
        (item) => item.productId === product.id,
      );

      if (existing) {
        if (existing.quantity >= product.stock) {
          return current;
        }

        return current.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item,
        );
      }

      return [
        ...current,
        {
          productId: product.id,
          quantity: 1,
        },
      ];
    });
  }

  function handleOrderSuccess(order: Order) {
    setCompletedOrderId(order.id);
    saveCart([]);
    setCart([]);
  }

  function handleChangeQuantity(
    productId: number,
    quantity: number,
  ) {
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return;
    }

    setCart((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity }
          : item,
      ),
    );
  }

  function handleRemoveFromCart(productId: number) {
    setCart((current) =>
      current.filter(
        (item) => item.productId !== productId,
      ),
    );
  }

  async function handleSignout() {
    try {
      await signout();
      setCompletedOrderId(null);
      setUser(null);
      setError("");
      navigate("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ошибка выхода",
      );
    }
  }

  if (loading) {
    return <p>Загрузка...</p>;
  }

  return (
    <>
      <header>
        <Link to="/">Комплектующие</Link>
        {" | "}

        <Link to="/catalog" data-testid="nav-catalog">
          Каталог
        </Link>
        {" | "}

        <Link to="/cart" data-testid="nav-cart">
          Корзина {cartCount > 0 && `(${cartCount})`}
        </Link>
        {" | "}

        {user ? (
          <>
            <Link to="/account" data-testid="nav-account">
              Личный кабинет
            </Link>
            {" | "}

            <button
              data-testid="nav-signout"
              onClick={handleSignout}
            >
              Выйти
            </button>
          </>
        ) : (
          <>
            <Link to="/signin" data-testid="nav-signin">
              Вход
            </Link>
            {" | "}

            <Link to="/signup" data-testid="nav-signup">
              Регистрация
            </Link>
          </>
        )}
      </header>

      {error && <p role="alert">{error}</p>}

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/products/:id"
            element={
              <ProductPage
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route
            path="/catalog"
            element={<CatalogPage />}
          />

          <Route
            path="/cart"
            element={
              <CartPage
                items={cart}
                onChangeQuantity={handleChangeQuantity}
                onRemove={handleRemoveFromCart}
              />
            }
          />

          <Route
            path="/checkout"
            element={
              completedOrderId !== null ? (
                <Navigate
                  to={`/orders/${completedOrderId}/success`}
                  replace
                />
              ) : cart.length === 0 ? (
                <Navigate to="/cart" replace />
              ) : !user ? (
                <Navigate to="/signin" replace />
              ) : (
                <CheckoutPage
                  items={cart}
                  onSuccess={handleOrderSuccess}
                />
              )
            }
          />
          <Route
            path="/orders/:id/success"
            element={
              user ? (
                <OrderSuccessPage />
              ) : (
                <Navigate to="/signin" replace />
              )
            }
          />
          <Route
            path="/signup"
            element={
              user ? (
                <Navigate to="/" replace />
              ) : (
                <AuthForm
                  key="signup"
                  mode="signup"
                  onSuccess={setUser}
                />
              )
            }
          />

          <Route
            path="/signin"
            element={
              user ? (
                <Navigate to="/" replace />
              ) : (
                <AuthForm
                  key="signin"
                  mode="signin"
                  onSuccess={setUser}
                />
              )
            }
          />

          <Route
            path="/account"
            element={
              user ? (
                <AccountPage user={user} />
              ) : (
                <Navigate to="/signin" replace />
              )
            }
          />

          <Route
            path="*"
            element={<h1>Страница не найдена</h1>}
          />
        </Routes>
      </main>
    </>
  );
}
