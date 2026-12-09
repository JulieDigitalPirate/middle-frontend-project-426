import { Link, Route, Routes } from "react-router-dom";

export default function App() {
  return (
    <>
      <header>
        <Link to="/">Комплектующие</Link>
        {" | "}
        <Link to="/catalog">Каталог</Link>
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={<h1>Интернет-магазин комплектующих для ПК</h1>}
          />
          <Route
            path="/catalog"
            element={<h1>Каталог товаров</h1>}
          />
          <Route path="*" element={<h1>Страница не найдена</h1>} />
        </Routes>
              <button
                onClick={() => {
                  throw new Error("Frontend monitoring test");
                }}
              >
                Проверить мониторинг
              </button>
      </main>
    </>
  );
}
