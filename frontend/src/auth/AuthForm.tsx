
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authenticate } from "./auth";
import type { User } from "./auth";

type Props = {
  mode: "signup" | "signin";
  onSuccess: (user: User) => void;
};

export default function AuthForm({ mode, onSuccess }: Props) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await authenticate(mode, { email, password });

      onSuccess(user);
      navigate("/");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Произошла ошибка",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <h1>{isSignup ? "Регистрация" : "Вход"}</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>

          <input
            id="email"
            data-testid="auth-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>

        <div>
          <label htmlFor="password">Пароль</label>

          <input
            id="password"
            data-testid="auth-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={isSignup ? "new-password" : "current-password"}
            maxLength={128}
            required
          />
        </div>

        {error && (
          <p data-testid="auth-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          data-testid="auth-submit"
          disabled={loading}
        >
          {isSignup ? "Зарегистрироваться" : "Войти"}
        </button>
      </form>

      <p>
        {isSignup ? (
          <Link to="/signin">Уже есть аккаунт? Войти</Link>
        ) : (
          <Link to="/signup">Нет аккаунта? Зарегистрироваться</Link>
        )}
      </p>
    </section>
  );
}
