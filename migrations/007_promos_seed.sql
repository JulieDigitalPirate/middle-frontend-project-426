INSERT INTO promos (title, description, product_id)
SELECT
  promo.title,
  promo.description,
  products.id
FROM (
  VALUES
    (
      'Игровая сборка',
      'Производительная видеокарта для современных игр',
      'GeForce RTX Gaming 1'
    ),
    (
      'Производительность без компромиссов',
      'Мощный процессор для игр и рабочих задач',
      'AMD Ryzen 1'
    ),
    (
      'Обновите свой компьютер',
      'Быстрая оперативная память нового поколения',
      'Kingston FURY 1'
    )
) AS promo(title, description, product_name)
JOIN products ON products.name = promo.product_name
WHERE products.stock > 0
ON CONFLICT (product_id) DO NOTHING;
