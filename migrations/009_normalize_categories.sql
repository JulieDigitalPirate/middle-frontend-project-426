INSERT INTO categories (slug, name)
VALUES
  ('psu', 'Блоки питания'),
  ('case', 'Корпуса'),
  ('cooling', 'Охлаждение'),
  ('peripherals', 'Периферия')
ON CONFLICT (slug) DO NOTHING;

UPDATE products
SET category = CASE category
  WHEN 'Видеокарты' THEN 'gpu'
  WHEN 'Процессоры' THEN 'cpu'
  WHEN 'Материнские платы' THEN 'motherboard'
  WHEN 'Оперативная память' THEN 'ram'
  WHEN 'Накопители' THEN 'ssd'
  WHEN 'Блоки питания' THEN 'psu'
  WHEN 'Корпуса' THEN 'case'
  WHEN 'Охлаждение' THEN 'cooling'
  WHEN 'Периферия' THEN 'peripherals'
  ELSE category
END
WHERE category IN (
  'Видеокарты',
  'Процессоры',
  'Материнские платы',
  'Оперативная память',
  'Накопители',
  'Блоки питания',
  'Корпуса',
  'Охлаждение',
  'Периферия'
);

DELETE FROM categories
WHERE slug IN (
  'Видеокарты',
  'Процессоры',
  'Материнские платы',
  'Оперативная память',
  'Накопители',
  'Блоки питания',
  'Корпуса',
  'Охлаждение',
  'Периферия'
)
AND NOT EXISTS (
  SELECT 1
  FROM products
  WHERE products.category = categories.slug
);
