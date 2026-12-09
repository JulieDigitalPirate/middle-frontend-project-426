INSERT INTO products
  (name, description, category, brand, price, stock)
VALUES
  ('GeForce RTX 4070', 'Видеокарта 12 ГБ', 'Видеокарты', 'NVIDIA', 62990, 10),
  ('Ryzen 7 7800X3D', 'Игровой процессор', 'Процессоры', 'AMD', 38990, 8),
  ('MAG B760 Tomahawk', 'Материнская плата DDR5', 'Материнские платы', 'MSI', 18990, 15),
  ('Core i5-14600K', 'Процессор Intel', 'Процессоры', 'Intel', 26990, 12),
  ('GeForce RTX 4060', 'Видеокарта 8 ГБ', 'Видеокарты', 'NVIDIA', 32990, 20),
  ('Kingston Fury 32GB', 'Оперативная память DDR5', 'Оперативная память', 'Kingston', 9990, 30),
  ('Samsung 990 Pro 1TB', 'SSD накопитель', 'Накопители', 'Samsung', 11990, 15),
  ('Corsair RM750', 'Блок питания 750 Вт', 'Блоки питания', 'Corsair', 10990, 7),
  ('DeepCool AK400', 'Кулер процессора', 'Охлаждение', 'DeepCool', 2990, 25),
  ('NZXT H5 Flow', 'Корпус для ПК', 'Корпуса', 'NZXT', 8990, 10),
  ('Logitech G102', 'Игровая мышь', 'Периферия', 'Logitech', 2490, 40),
  ('Samsung 980 1TB', 'SSD накопитель M.2', 'Накопители', 'Samsung', 7990, 10)
ON CONFLICT (name) DO NOTHING;
