
# Интернет-магазин комплектующих для ПК

[![hexlet-check](https://github.com/JulieDigitalPirate/middle-frontend-project-426/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/JulieDigitalPirate/middle-frontend-project-426/actions/workflows/hexlet-check.yml)

[![CI](https://github.com/JulieDigitalPirate/middle-frontend-project-426/actions/workflows/ci.yml/badge.svg)](https://github.com/JulieDigitalPirate/middle-frontend-project-426/actions/workflows/ci.yml)

## О проекте

Fullstack-интернет-магазин комплектующих для ПК,
разработанный в рамках программы Middle Frontend Developer
на Хекслете.

[Развёрнутое приложение](https://pc-shop-426.onrender.com)

## Функциональность

- Регистрация, авторизация и управление сессиями.
- Главная страница с промо-блоками из базы данных.
- Каталог товаров с серверной фильтрацией и пагинацией.
- Поиск с debounce и отменой устаревших запросов.
- Сохранение фильтров в URL.
- Карточка товара.
- Корзина с сохранением в localStorage.
- Оформление заказа с доставкой или самовывозом.
- Атомарное создание заказа.
- Расчёт стоимости на сервере.
- Личный кабинет с историей заказов.
- Адаптивный интерфейс.

## Стек технологий

### Frontend

- React
- TypeScript
- React Router
- Vite
- CSS

### Backend

- Node.js
- Fastify
- TypeScript
- PostgreSQL
- TypeBox

### API

- TypeSpec
- OpenAPI
- openapi-typescript
- openapi-box

### Инфраструктура и тестирование

- Docker
- Docker Compose
- GitHub Actions
- Playwright
- Render
- Sentry SDK
- Bugsink

## Архитектура

Frontend и Backend работают на одном origin.

Fastify обслуживает API и статические файлы frontend.

Контракт API описан в TypeSpec и используется для
автоматической генерации OpenAPI, типов frontend
и схем валидации backend.

Миграции и идемпотентное наполнение базы данных
выполняются при запуске приложения.

## Локальный запуск

Требования:

- Docker
- Docker Compose

```bash
git clone https://github.com/JulieDigitalPirate/middle-frontend-project-426.git

cd middle-frontend-project-426

docker compose up --build -d
```

Приложение доступно по адресу:

http://localhost:3000

### Остановка приложения

```bash
docker compose down
```

## Переменные окружения

| Переменная | Назначение |
|---|---|
| PORT | Порт приложения |
| DATABASE_URL | Строка подключения к PostgreSQL |
| SENTRY_DSN | Мониторинг backend |
| VITE_SENTRY_DSN | Мониторинг frontend |

## Генерация API

```bash
npm ci
npm run api:generate
```

Цепочка генерации:

TypeSpec → OpenAPI → TypeScript types / TypeBox schemas

Генерация также выполняется автоматически перед сборкой.

## Сборка

```bash
npm run build
```

## Автоматические тесты

```bash
npm ci
npx playwright install chromium
docker compose up --build -d
```

После запуска приложения:

```bash
BASE_URL=http://localhost:3000 npm test
```

Тесты покрывают:

- Авторизацию.
- Главную страницу.
- Каталог и фильтрацию.
- Карточку товара.
- Корзину.
- Оформление заказа.
- Историю заказов.
- Работоспособность приложения.

## CI/CD

GitHub Actions автоматически собирает Docker-образ,
запускает приложение, проверяет API и выполняет
браузерные тесты Playwright.

Деплой выполняется на Render после успешного CI.

## Мониторинг ошибок

Мониторинг frontend и backend настроен
через Sentry SDK и Bugsink.

### Список зарегистрированных ошибок

![Monitoring](docs/monitoring.png)

### Frontend

![Frontend error](docs/frontend-error.png)

### Backend

![Backend error](docs/backend-error.png)

## О Хекслете

Учебный проект программы
[Middle Frontend Developer](https://ru.hexlet.io/programs/middle-frontend).
