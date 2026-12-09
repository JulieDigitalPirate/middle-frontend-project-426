INSERT INTO products (
  name,
  description,
  category,
  brand,
  price,
  stock,
  image_url
)
SELECT
  category_data.prefix || ' ' || series.number,
  category_data.description,
  category_data.slug,
  category_data.brand,
  category_data.base_price + series.number * 1100,
  CASE
    WHEN series.number % 5 = 0 THEN 0
    ELSE series.number + 2
  END,
  CASE
    WHEN series.number % 4 = 0 THEN NULL
    ELSE '/images/' || category_data.slug || '.svg'
  END
FROM (
  VALUES
    ('gpu', 'GeForce RTX Gaming', 'Видеокарта для игрового ПК', 'NVIDIA', 25000),
    ('cpu', 'AMD Ryzen', 'Процессор для компьютера', 'AMD', 10000),
    ('motherboard', 'ASUS PRIME', 'Материнская плата', 'ASUS', 8000),
    ('ram', 'Kingston FURY', 'Оперативная память DDR5', 'Kingston', 3000),
    ('ssd', 'Samsung SSD', 'Твердотельный накопитель', 'Samsung', 4000)
) AS category_data(slug, prefix, description, brand, base_price)
CROSS JOIN generate_series(1, 12) AS series(number)
ON CONFLICT (name) DO NOTHING;
