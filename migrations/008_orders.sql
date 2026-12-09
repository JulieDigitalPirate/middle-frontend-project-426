CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'paid'
    CHECK (status = 'paid'),
  method TEXT NOT NULL
    CHECK (method IN ('delivery', 'pickup')),
  recipient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  total INTEGER NOT NULL CHECK (total >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CHECK (
    (method = 'delivery' AND address IS NOT NULL)
    OR
    (method = 'pickup' AND address IS NULL)
  )
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL
    REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL,
  product_name TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  UNIQUE (order_id, product_id)
);

CREATE INDEX IF NOT EXISTS orders_user_idx
ON orders (user_id);

CREATE INDEX IF NOT EXISTS order_items_order_idx
ON order_items (order_id);
