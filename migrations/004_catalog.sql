CREATE TABLE IF NOT EXISTS categories (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

INSERT INTO categories (slug, name)
VALUES
  ('gpu', 'Видеокарты'),
  ('cpu', 'Процессоры'),
  ('motherboard', 'Материнские платы'),
  ('ram', 'Оперативная память'),
  ('ssd', 'Накопители')
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE products
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Сохраняем категории ранее добавленных товаров.
INSERT INTO categories (slug, name)
SELECT DISTINCT category, category
FROM products
ON CONFLICT (slug) DO NOTHING;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'products_category_fk'
          AND conrelid = 'products'::regclass
    ) THEN
        ALTER TABLE products
        ADD CONSTRAINT products_category_fk
        FOREIGN KEY (category) REFERENCES categories(slug);
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS products_category_idx
ON products (category);

CREATE INDEX IF NOT EXISTS products_price_idx
ON products (price);
