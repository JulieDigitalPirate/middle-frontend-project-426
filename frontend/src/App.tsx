
import { useEffect, useState } from "react";
import {
  Link,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";

import AuthForm from "./AuthForm";
import { getCurrentUser, signout } from "./auth";
import type { User } from "./auth";
import CatalogPage from "./CatalogPage";
import HomePage from "./HomePage";
import ProductPage from "./ProductPage";

export default function App() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function handleSignout() {
    try {
      await signout();
      setUser(null);
      setError("");
      navigate("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка выхода",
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
            element={<ProductPage />}
          />

          <Route
            path="/catalog"
            element={<CatalogPage />}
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
                <section>
                  <h1>Личный кабинет</h1>
                  <p>{user.email}</p>
                  <h2>История заказов</h2>
                  <p>У вас пока нет заказов</p>
                </section>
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
